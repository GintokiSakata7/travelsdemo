/**
 * Central Business Configuration for SURANNA TRAVELS
 * ---------------------------------------------------
 * Edit this single file to update brand identity, contact details,
 * vehicle base rates, package starting prices, advance fee, and
 * illustrative fare-calculator routes.
 */

export const BUSINESS_CONFIG = {
  brand: {
    name: 'SURANNA TRAVELS',
    shortName: 'SURANNA',
    tagline: 'Your Journey Starts Here. We Handle the Rest.',
    demoNotice:
      'Interactive Frontend Demo by Majin Studios — All payments, WhatsApp previews, and fleet schedules are simulated locally.',
    copyrightHolder: 'Suranna Travels',
  },

  contact: {
    // Editable placeholder contact details for demonstration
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
      // Populate real URLs when live; empty values render gracefully without dead links
      { label: 'Instagram', url: '' },
      { label: 'Facebook', url: '' },
      { label: 'YouTube', url: '' },
    ],
  },

  booking: {
    currencySymbol: '₹',
    currencyCode: 'INR',
    defaultAdvanceAmount: 2000,
    demoUpiId: 'surannatravels.demo@upi',
    demoUpiPayeeName: 'Suranna Travels (Demo)',
    deployedBaseOrigin: '', // Leave blank to automatically use window.location.origin
    journeyTypes: ['One Way', 'Round Trip', 'Outstation'] as const,
  },

  pricing: {
    vehicles: {
      'innova-crysta': {
        ratePerKm: 18,
        seats: 7,
      },
      'traveller-17': {
        ratePerKm: 26,
        seats: 17,
      },
    },
    packages: {
      'tirupati-sabarimala': {
        startingPrice: 3999,
        priceLabel: 'Indicative starting price',
      },
      'goa-araku': {
        startingPrice: 4999,
        priceLabel: 'Indicative starting price',
      },
    },
    illustrativeQuote: {
      id: 'hyd-tirupati-example',
      pickup: 'Hyderabad',
      destination: 'Tirupati',
      journeyType: 'Round Trip' as const,
      vehicleId: 'innova-crysta' as const,
      illustrativeTotal: 14200,
      illustrativeDistanceKm: 788,
      note: 'Illustrative showcase quote from the Suranna Travels reference walkthrough. Tolls, interstate permits, parking, and driver allowances are confirmed separately upon enquiry.',
    },
  },

  illustrativeRoutes: [
    {
      id: 'hyd-tirupati',
      pickup: 'Hyderabad',
      destination: 'Tirupati',
      oneWayKm: 560,
      roundTripKm: 1120,
      highlights: 'NH44 via Kurnool & Kadapa — Tirumala Pilgrimage Corridor',
    },
    {
      id: 'hyd-araku',
      pickup: 'Hyderabad',
      destination: 'Araku Valley',
      oneWayKm: 675,
      roundTripKm: 1350,
      highlights: 'Eastern Ghats ascent via Visakhapatnam & Ananthagiri Ghat',
    },
    {
      id: 'hyd-goa',
      pickup: 'Hyderabad',
      destination: 'Goa',
      oneWayKm: 660,
      roundTripKm: 1320,
      highlights: 'Cross-Deccan coastal route via Zaheerabad, Belgaum & Chorla Ghat',
    },
    {
      id: 'hyd-sabarimala',
      pickup: 'Hyderabad',
      destination: 'Sabarimala (Pamba)',
      oneWayKm: 1190,
      roundTripKm: 2380,
      highlights: 'Interstate pilgrimage circuit to Pamba Base via Salem / Palakkad',
    },
    {
      id: 'vijayawada-tirupati',
      pickup: 'Vijayawada',
      destination: 'Tirupati',
      oneWayKm: 390,
      roundTripKm: 780,
      highlights: 'NH16 Coastal Expressway via Ongole & Nellore',
    },
    {
      id: 'vizag-araku',
      pickup: 'Visakhapatnam',
      destination: 'Araku Valley',
      oneWayKm: 115,
      roundTripKm: 230,
      highlights: 'Scenic Eastern Ghats drive past Borra Caves & coffee estates',
    },
  ],

  adminOverviewBaseline: {
    // Reference baseline counts from the Suranna Travels product showcase (illustrative demo data)
    '30d': {
      totalBookings: 47,
      revenue: 154000,
      label: 'Last 30 Days (Illustrative Baseline)',
      trendSeries: [
        { label: 'Wk 1', bookings: 9, revenue: 28500 },
        { label: 'Wk 2', bookings: 12, revenue: 39200 },
        { label: 'Wk 3', bookings: 11, revenue: 36800 },
        { label: 'Wk 4', bookings: 15, revenue: 49500 },
      ],
    },
    '7d': {
      totalBookings: 14,
      revenue: 48200,
      label: 'Last 7 Days (Illustrative Baseline)',
      trendSeries: [
        { label: 'Mon', bookings: 2, revenue: 6400 },
        { label: 'Tue', bookings: 1, revenue: 3999 },
        { label: 'Wed', bookings: 3, revenue: 11200 },
        { label: 'Thu', bookings: 2, revenue: 7400 },
        { label: 'Fri', bookings: 2, revenue: 6800 },
        { label: 'Sat', bookings: 3, revenue: 8401 },
        { label: 'Sun', bookings: 1, revenue: 4000 },
      ],
    },
    today: {
      totalBookings: 3,
      revenue: 10999,
      label: 'Today (Illustrative Baseline)',
      trendSeries: [
        { label: '08:00', bookings: 1, revenue: 3999 },
        { label: '12:00', bookings: 1, revenue: 2000 },
        { label: '16:00', bookings: 1, revenue: 5000 },
        { label: '20:00', bookings: 0, revenue: 0 },
      ],
    },
  },
} as const;

export type JourneyType = (typeof BUSINESS_CONFIG.booking.journeyTypes)[number];
export type VehicleCategoryId = keyof typeof BUSINESS_CONFIG.pricing.vehicles;
export type PackageId = keyof typeof BUSINESS_CONFIG.pricing.packages;
export type OverviewRange = 'today' | '7d' | '30d';
