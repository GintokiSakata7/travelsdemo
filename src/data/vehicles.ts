import { BUSINESS_CONFIG } from '../config/business';
import type { VehicleCategory } from '../types';

export const VEHICLE_CATEGORIES: VehicleCategory[] = [
  {
    id: 'innova-crysta',
    name: 'Toyota Innova Crysta',
    shortName: 'Innova Crysta',
    tagline: 'Executive 7-seater MPV engineered for effortless highway cruising and ghat climbs.',
    seats: BUSINESS_CONFIG.pricing.vehicles['innova-crysta'].seats,
    ratePerKm: BUSINESS_CONFIG.pricing.vehicles['innova-crysta'].ratePerKm,
    airConditioned: true,
    seatStyle: 'Plush ergonomic MPV seating (7 seats)',
    luggageNote: 'Dedicated rear boot space suitable for family weekend luggage',
    bestFor: ['Family Pilgrimages', 'Executive Outstation Trips', 'Airport & City Transfers'],
    amenities: [
      '7-Passenger Capacity',
      'Dual-Zone Air Conditioning',
      'Highway Suspension Comfort',
      'Charging Outlets',
      'Dedicated Luggage Space',
    ],
    description:
      'Ideal for families, small groups, and corporate outstation travel. The Toyota Innova Crysta balances quiet highway refinement with confident hill-road handling for routes like Tirupati, Araku Valley, and coastal highways.',
    heroImage: '/images/fleet/innova-crysta-exterior-front.webp',
    gallery: [
      {
        src: '/images/fleet/innova-crysta-exterior-front.webp',
        alt: 'Toyota Innova Crysta front three-quarter exterior view',
        caption: 'Commanding road presence and long-wheelbase touring stance',
        objectPosition: 'center center',
      },
      {
        src: '/images/fleet/innova-crysta-exterior-rear.webp',
        alt: 'Toyota Innova Crysta rear quarter exterior view',
        caption: 'Spacious tailgate and balanced highway proportions',
        objectPosition: 'center center',
      },
      {
        src: '/images/fleet/innova-crysta-cabin-interior.webp',
        alt: 'Toyota Innova cabin dashboard and seating interior',
        caption: 'Clean, climate-controlled cabin designed for long-distance comfort',
        objectPosition: 'center center',
      },
    ],
  },
  {
    id: 'traveller-17',
    name: '17-Seater Traveller',
    shortName: '17-Seater Traveller',
    tagline: 'High-roof air-conditioned group coach with pushback seating for unified group travel.',
    seats: BUSINESS_CONFIG.pricing.vehicles['traveller-17'].seats,
    ratePerKm: BUSINESS_CONFIG.pricing.vehicles['traveller-17'].ratePerKm,
    airConditioned: true,
    seatStyle: 'Individual Pushback Reclining Seats (17 seats)',
    luggageNote: 'Overhead racks and rear bay suited for group pilgrimage & holiday baggage',
    bestFor: ['Group Pilgrimages', 'Extended Family Tours', 'Team Offsites & Coastal Trips'],
    amenities: [
      '17-Passenger Capacity',
      'Reclining Pushback Seats',
      'Full-Cabin Air Conditioning',
      'Wide Panoramic Windows',
      'Generous Group Luggage Bay',
    ],
    description:
      'Built for travelling together without splitting into multiple cars. Featuring 17 individual pushback seats, powerful roof-mounted air conditioning, and tall aisle clearance, the 17-Seater Traveller keeps entire groups comfortable across long South Indian circuits.',
    heroImage: '/images/fleet/traveller-17-exterior-luxury.webp',
    gallery: [
      {
        src: '/images/fleet/traveller-17-exterior-luxury.webp',
        alt: 'Force Traveller luxury tourist coach exterior',
        caption: 'High-roof Force Traveller configured for premium group charters',
        objectPosition: 'center center',
      },
      {
        src: '/images/fleet/traveller-17-highway-tour.webp',
        alt: 'Force Traveller cruising a scenic Indian mountain highway',
        caption: 'Proven mountain and interstate highway capability for 17 passengers',
        objectPosition: 'center center',
      },
      {
        src: '/images/fleet/traveller-17-cabin-seats.webp',
        alt: 'Tourist coach pushback passenger seating aisle view',
        caption: 'Pushback cushioned seating row layout for relaxed multi-hour journeys',
        objectPosition: 'center center',
      },
    ],
  },
];

export function getVehicleCategory(id: string | undefined): VehicleCategory | undefined {
  return VEHICLE_CATEGORIES.find((v) => v.id === id);
}
