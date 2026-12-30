import type {
  PackageBookingMode,
  PackagePricingBasis,
  PrivateJourneyType,
  QuoteInclusionState,
} from '../types';

/**
 * Central Business Configuration for SURANNA TRAVELS
 * ---------------------------------------------------
 * Edit this single file to update brand identity, contact details,
 * vehicle reference tariff notes, package pricing basis, advance demo fee,
 * and default quotation line-item templates.
 */

export const BUSINESS_CONFIG = {
  brand: {
    name: 'SURANNA TRAVELS',
    shortName: 'SURANNA',
    tagline: "Wherever You're Headed, There's a Better Way to Get There.",
    demoNotice:
      'Interactive Frontend Demo by Majin Studios — All departures, seat inventory, quotations, and simulated receipts operate locally.',
    copyrightHolder: 'Suranna Travels',
  },

  contact: {
    // Configurable demo contact placeholders
    phoneDisplay: '+91 98480 00000 (Demo)',
    phoneHref: 'tel:+919848000000',
    whatsappNumber: '919848000000', // Digits only with country code
    whatsappDisplay: '+91 98480 00000 (Demo WhatsApp)',
    email: 'bookings@surannatravels-demo.in',
    officeAddress: 'Main Dispatch Desk, Hyderabad — Configurable Service Hub',
    operatingHours: '06:00 AM – 10:30 PM IST (Booking Desk)',
    serviceRegions: [
      'Hyderabad & Telangana',
      'Tirupati & Andhra Pradesh',
      'Goa Coastal Circuit',
      'Araku Valley & Eastern Ghats',
      'Sabarimala & Kerala Corridor',
    ],
    socialLinks: [
      { label: 'Instagram', url: '' },
      { label: 'Facebook', url: '' },
      { label: 'YouTube', url: '' },
    ],
  },

  booking: {
    currencySymbol: '₹',
    currencyCode: 'INR',
    defaultAdvanceAmount: 5000,
    deployedBaseOrigin: '', // Leave blank to use window.location.origin automatically
    privateJourneyTypes: [
      'One Way',
      'Round Trip',
      'Multi-Day Journey',
      'Custom Itinerary',
    ] as readonly PrivateJourneyType[],
  },

  pricing: {
    // Retained strictly as internal reference tariff notes — NOT as automatic distance * rate trip pricing
    vehicles: {
      'innova-crysta': {
        seats: 7,
        referenceTariffPerKm: 24,
        referenceTariffNote: 'Reference tariff ₹24/km (final trip quote depends on route, days & operator policy)',
      },
      'traveller-17': {
        seats: 17,
        referenceTariffPerKm: 32,
        referenceTariffNote: 'Reference tariff ₹32/km (final trip quote depends on route, days & operator policy)',
      },
    },

    packages: {
      'tirupati-sabarimala': {
        configuredAmount: 5999,
        pricingBasis: 'Starting Price' as PackagePricingBasis,
        availableModes: ['shared-departure', 'private-hire', 'enquiry-only'] as PackageBookingMode[],
        priceBasisNote:
          '₹5,999 is an indicative starting reference price (pricing basis — per person vs group vs vehicle — is confirmed upon enquiry).',
      },
      'goa-araku': {
        configuredAmount: 9999,
        pricingBasis: 'Starting Price' as PackagePricingBasis,
        availableModes: ['shared-departure', 'private-hire', 'enquiry-only'] as PackageBookingMode[],
        priceBasisNote:
          '₹9,999 is an indicative starting reference price (pricing basis — per person vs group vs vehicle — is confirmed upon enquiry).',
      },
    },

    approvedIllustrativeQuotes: [
      {
        id: 'hyd-tirupati-innova-sample',
        pickup: 'Hyderabad',
        destination: 'Tirupati',
        journeyType: 'Round Trip' as PrivateJourneyType,
        vehicleCategoryId: 'innova-crysta' as const,
        indicativeBasePackageCharge: 28500,
        note: 'Illustrative market-benchmark quote for Hyderabad → Tirupati round trip in an Innova Crysta (₹28,500 base package). Tolls, parking, state entry permits, and driver bata remain subject to operator confirmation.',
      },
      {
        id: 'hyd-tirupati-traveller-sample',
        pickup: 'Hyderabad',
        destination: 'Tirupati',
        journeyType: 'Round Trip' as PrivateJourneyType,
        vehicleCategoryId: 'traveller-17' as const,
        indicativeBasePackageCharge: 48500,
        note: 'Illustrative market-benchmark group quote for Hyderabad → Tirupati round trip in a 17-Seater Traveller (₹48,500 base package). Tolls, parking, state permits, and driver bata remain subject to operator confirmation.',
      },
    ],

    defaultQuoteLineTemplates: [
      {
        key: 'vehicle-hire',
        name: 'Vehicle Hire / Trip Package Charge',
        description: 'Base exclusive charter charge for the selected vehicle & route',
        defaultInclusion: 'To Be Confirmed' as QuoteInclusionState,
      },
      {
        key: 'fuel',
        name: 'Fuel Inclusion / Fuel Charge',
        description: 'Diesel/fuel coverage per operator trip policy',
        defaultInclusion: 'Included' as QuoteInclusionState,
      },
      {
        key: 'driver-allowance',
        name: 'Driver Allowance (Bata)',
        description: 'Daily driver allowance for outstation duty',
        defaultInclusion: 'To Be Confirmed' as QuoteInclusionState,
      },
      {
        key: 'tolls',
        name: 'Highway Toll Charges',
        description: 'FASTag & expressway tolls along route',
        defaultInclusion: 'Payable at Actuals' as QuoteInclusionState,
      },
      {
        key: 'parking',
        name: 'Parking & Hill Entry Fees',
        description: 'Temple, viewpoint & city parking charges',
        defaultInclusion: 'Payable at Actuals' as QuoteInclusionState,
      },
      {
        key: 'permits',
        name: 'State Entry Taxes & Permits',
        description: 'Interstate border permit where crossing state lines',
        defaultInclusion: 'To Be Confirmed' as QuoteInclusionState,
      },
      {
        key: 'night-halt',
        name: 'Driver Night Halt / Accommodation',
        description: 'Applicable only on overnight / multi-day itineraries',
        defaultInclusion: 'Not Applicable' as QuoteInclusionState,
      },
      {
        key: 'extra-day',
        name: 'Extra-Day Charge (If Extended)',
        description: 'Per-day retention charge beyond scheduled return date',
        defaultInclusion: 'Not Applicable' as QuoteInclusionState,
      },
      {
        key: 'extra-distance',
        name: 'Extra-Distance Charge (Beyond Included km)',
        description: 'Additional kilometre tariff only if itinerary exceeds agreed slab',
        defaultInclusion: 'Not Applicable' as QuoteInclusionState,
      },
    ],
  },

  adminOverviewBaseline: {
    // Clearly labelled illustrative historical showcase baseline (separate from live session actions)
    '30d': {
      sampleBookings: 47,
      sampleBookingValue: 324000,
      label: 'Last 30 Days — Illustrative Historical Reference',
      trendSeries: [
        { label: 'Wk 1', bookings: 9, value: 62500 },
        { label: 'Wk 2', bookings: 12, value: 84200 },
        { label: 'Wk 3', bookings: 11, value: 78800 },
        { label: 'Wk 4', bookings: 15, value: 98500 },
      ],
    },
    '7d': {
      sampleBookings: 14,
      sampleBookingValue: 96500,
      label: 'Last 7 Days — Illustrative Historical Reference',
      trendSeries: [
        { label: 'Mon', bookings: 2, value: 12400 },
        { label: 'Tue', bookings: 1, value: 5999 },
        { label: 'Wed', bookings: 3, value: 22200 },
        { label: 'Thu', bookings: 2, value: 14800 },
        { label: 'Fri', bookings: 2, value: 13600 },
        { label: 'Sat', bookings: 3, value: 17502 },
        { label: 'Sun', bookings: 1, value: 9999 },
      ],
    },
    today: {
      sampleBookings: 3,
      sampleBookingValue: 24500,
      label: 'Today — Illustrative Historical Reference',
      trendSeries: [
        { label: '08:00', bookings: 1, value: 5999 },
        { label: '12:00', bookings: 1, value: 5000 },
        { label: '16:00', bookings: 1, value: 13501 },
        { label: '20:00', bookings: 0, value: 0 },
      ],
    },
  },
} as const;

export type VehicleCategoryId = keyof typeof BUSINESS_CONFIG.pricing.vehicles;
export type PackageId = keyof typeof BUSINESS_CONFIG.pricing.packages;
export type OverviewRange = 'today' | '7d' | '30d';
