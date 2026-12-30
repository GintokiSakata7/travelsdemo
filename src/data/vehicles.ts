import { BUSINESS_CONFIG } from '../config/business';
import type { VehicleCategory } from '../types';

export const VEHICLE_CATEGORIES: VehicleCategory[] = [
  {
    id: 'innova-crysta',
    name: 'Toyota Innova Crysta',
    shortName: 'Innova Crysta',
    tagline: 'Executive 7-seater AC MPV for private family journeys and hill corridors.',
    seats: BUSINESS_CONFIG.pricing.vehicles['innova-crysta'].seats,
    airConditioned: true,
    seatStyle: 'Ergonomic 7-passenger MPV cabin seating',
    luggageNote: 'Dedicated rear boot suited for family weekend or pilgrimage luggage (approx. 4–5 medium bags)',
    groupSuitability: 'Best suited for couples, families, and small groups of 2 to 7 travellers hiring an exclusive ride.',
    bestFor: ['Family Pilgrimages', 'Executive Outstation Trips', 'Airport & City Transfers'],
    amenities: [
      '7-Passenger Exclusive Capacity',
      'Dual-Zone Air Conditioning',
      'Highway & Ghat Suspension Comfort',
      'Cabin Charging Outlets',
      'Dedicated Rear Luggage Bay',
    ],
    description:
      'Reserved strictly as an entire private vehicle for your itinerary. The Toyota Innova Crysta combines quiet highway refinement with confident ghat handling across routes like Tirupati, Araku Valley, and coastal highways.',
    referenceTariffNote: BUSINESS_CONFIG.pricing.vehicles['innova-crysta'].referenceTariffNote,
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
    tagline: 'High-roof AC pushback coach used for both scheduled shared departures and private group charters.',
    seats: BUSINESS_CONFIG.pricing.vehicles['traveller-17'].seats,
    airConditioned: true,
    seatStyle: '17 Individual Pushback Reclining Seats',
    luggageNote: 'Overhead racks and rear luggage compartment suited for group yatra & holiday bags',
    groupSuitability: 'Best suited for groups of 8 to 17 hiring an entire coach, or solo/small-group travellers booking individual seats on scheduled departures.',
    bestFor: ['Scheduled Shared Departures', 'Group Pilgrimages', 'Extended Family & Team Trips'],
    amenities: [
      '17-Passenger Pushback Capacity',
      'Individual Reclining Pushback Seats',
      'Full-Cabin Air Conditioning',
      'Wide Panoramic Touring Windows',
      'Generous Group Luggage Bay',
    ],
    description:
      'Designed so larger groups travel together in one coordinated cabin—and also deployed on scheduled shared-seat departures for solo travellers and pairs. Features 17 pushback seats, powerful AC, and tall aisle clearance.',
    referenceTariffNote: BUSINESS_CONFIG.pricing.vehicles['traveller-17'].referenceTariffNote,
    heroImage: '/images/fleet/traveller-17-exterior-luxury.webp',
    gallery: [
      {
        src: '/images/fleet/traveller-17-exterior-luxury.webp',
        alt: 'Force Traveller luxury tourist coach exterior',
        caption: 'High-roof Force Traveller configured for group charters & shared departures',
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
        caption: 'Pushback cushioned seating layout for relaxed multi-hour journeys',
        objectPosition: 'center center',
      },
    ],
  },
];

export function getVehicleCategory(id: string | undefined): VehicleCategory | undefined {
  return VEHICLE_CATEGORIES.find((v) => v.id === id);
}
