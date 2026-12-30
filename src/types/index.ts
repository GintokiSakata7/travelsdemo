import type { VehicleCategoryId } from '../config/business';

export type BookingType = 'shared-seat' | 'private-hire' | 'package' | 'custom-quote';

export type PrivateJourneyType =
  | 'One Way'
  | 'Round Trip'
  | 'Multi-Day Journey'
  | 'Custom Itinerary';

export type PackagePricingBasis =
  | 'Per Person'
  | 'Per Vehicle'
  | 'Per Group'
  | 'Starting Price'
  | 'Enquiry Required'
  | 'Unconfirmed';

export type PackageBookingMode = 'shared-departure' | 'private-hire' | 'enquiry-only';

export type DepartureStatus =
  | 'Scheduled (Demo)'
  | 'Filling Fast (Demo)'
  | 'Full (Demo)'
  | 'Departed (Demo)'
  | 'Cancelled (Demo)';

export type QuoteInclusionState =
  | 'Included'
  | 'Separately Charged'
  | 'Payable at Actuals'
  | 'To Be Confirmed'
  | 'Not Applicable';

export type QuoteStatus =
  | 'New Request'
  | 'Reviewing'
  | 'Quote Prepared'
  | 'Shared with Customer (Demo)'
  | 'Accepted (Demo)'
  | 'Declined'
  | 'Expired';

export type BookingStatus =
  | 'Seat Reserved (Demo)'
  | 'Quote Requested'
  | 'Quote Prepared'
  | 'Confirmed (Demo)'
  | 'Assigned'
  | 'Completed (Demo)'
  | 'Cancelled (Demo)'
  | 'Follow-up Required';

export type PaymentDemoStatus =
  | 'Not Applicable (Enquiry)'
  | 'Pending Advance'
  | 'Advance Simulated'
  | 'Refunded (Demo)';

export type TripStatus =
  | 'Upcoming'
  | 'Ongoing'
  | 'Completed'
  | 'Cancelled (Demo)';

export type FleetAvailabilityStatus = 'Available' | 'Maintenance / Unavailable';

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
  airConditioned: boolean;
  seatStyle: string;
  luggageNote: string;
  groupSuitability: string;
  bestFor: string[];
  amenities: string[];
  description: string;
  referenceTariffNote: string;
  heroImage: string;
  gallery: VehicleImage[];
}

export interface FleetUnit {
  id: string;
  unitCode: string; // Demo identifier without invented real registration plates
  categoryId: VehicleCategoryId;
  label: string;
  seats: number;
  status: FleetAvailabilityStatus;
  notes: string;
}

export interface ScheduledDeparture {
  id: string;
  code: string;
  origin: string;
  destination: string;
  departureDate: string;
  departureTime: string;
  vehicleCategoryId: VehicleCategoryId;
  capacity: number;
  farePerSeat: number;
  status: DepartureStatus;
  pickupPoint: string;
  dropPoint: string;
  packageId?: 'tirupati-sabarimala' | 'goa-araku';
  assignedFleetUnitId?: string | null;
  assignedDriverId?: string | null;
  notes?: string;
  isIllustrativeDemo: true;
}

export interface QuoteLineItem {
  id: string;
  name: string;
  description: string;
  amount: number | null;
  inclusionState: QuoteInclusionState;
  optional?: boolean;
  displayOrder: number;
}

export interface QuoteRecord {
  id: string;
  quoteRef: string;
  bookingId: string;
  bookingReference: string;
  createdAt: string;
  updatedAt: string;
  validUntil?: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  pickup: string;
  destination: string;
  intermediateStops: string[];
  journeyType: PrivateJourneyType;
  travelDate: string;
  pickupTime: string;
  returnDate?: string;
  passengers: number;
  luggageBags: number;
  vehicleCategoryId: VehicleCategoryId;
  packageId?: string;
  packageDestination?: string;
  specialRequirements?: string;
  lineItems: QuoteLineItem[];
  discount: number;
  taxAmount: number;
  taxLabel?: string;
  subtotal: number;
  grandTotal: number | null;
  isProvisional: boolean;
  status: QuoteStatus;
  operatorNotes?: string;
}

export interface DestinationHighlight {
  id: string;
  name: string;
  packageId: 'tirupati-sabarimala' | 'goa-araku';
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
  configuredAmount: number;
  pricingBasis: PackagePricingBasis;
  priceBasisNote: string;
  availableModes: PackageBookingMode[];
  recommendedVehicleId: VehicleCategoryId;
  configuredDuration?: string;
  includedServices?: string[];
  excludedServices?: string[];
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

export interface BookingRecord {
  id: string;
  reference: string;
  bookingType: BookingType;
  createdAt: string;
  isLiveDemoSubmission?: boolean;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  specialInstructions?: string;

  // Journey details
  pickup: string;
  destination: string;
  intermediateStops?: string[];
  journeyType?: PrivateJourneyType;
  travelDate: string;
  pickupTime: string;
  returnDate?: string;
  tripDurationLabel?: string;
  passengers: number;
  luggageBags?: number;

  // Shared-seat specific
  departureId?: string;
  reservedSeats?: number;
  farePerSeat?: number;

  // Private-hire / Package / Quote specific
  vehicleCategoryId?: VehicleCategoryId;
  packageId?: string;
  packageDestination?: string;
  packageBookingMode?: PackageBookingMode;
  packagePricingBasis?: PackagePricingBasis;
  quotationId?: string;

  // Financial demo tracking (strictly separated by booking model)
  bookingValue: number | null; // Null when quote is pending/unconfirmed
  isProvisionalValue?: boolean;
  advanceAmount: number;
  amountCollectedDemo: number;
  bookingStatus: BookingStatus;
  paymentStatus: PaymentDemoStatus;

  // Dispatch (ONLY set by valid admin assignment for private/exclusive trips)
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
  availability: 'Available' | 'Off Duty';
  languages: string[];
  notes: string;
}

export interface TripRecord {
  id: string;
  bookingId: string;
  bookingReference: string;
  bookingType: Exclude<BookingType, 'shared-seat'>;
  customerName: string;
  customerPhone: string;
  routeLabel: string;
  pickup: string;
  destination: string;
  intermediateStops?: string[];
  startDate: string;
  endDate: string;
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
  type: 'booking' | 'payment' | 'dispatch' | 'fleet' | 'document' | 'departure' | 'quote';
}

export interface SharedSeatDraft {
  origin: string;
  destination: string;
  travelDate: string;
  departureId: string;
  seats: number;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  specialInstructions: string;
}

export interface PrivateHireDraft {
  journeyType: PrivateJourneyType;
  pickup: string;
  destination: string;
  intermediateStops: string;
  travelDate: string;
  pickupTime: string;
  returnDate: string;
  passengers: number;
  luggageBags: number;
  vehicleCategoryId: VehicleCategoryId;
  specialRequirements: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
}

export interface PackageDraft {
  packageId: 'tirupati-sabarimala' | 'goa-araku';
  destination: string;
  bookingMode: PackageBookingMode;
  departureId: string;
  seats: number;
  vehicleCategoryId: VehicleCategoryId;
  pickup: string;
  travelDate: string;
  pickupTime: string;
  returnDate: string;
  passengers: number;
  luggageBags: number;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  specialInstructions: string;
}
