import { BUSINESS_CONFIG } from '../config/business';
import type { DestinationHighlight, TourPackage } from '../types';

export const DESTINATION_HIGHLIGHTS: DestinationHighlight[] = [
  {
    id: 'tirupati',
    name: 'Tirupati',
    packageId: 'tirupati-sabarimala',
    region: 'Andhra Pradesh — Sapthagiri Hills',
    tagline: 'Sacred seven-hill ascent and timeless temple architecture.',
    overview:
      'Available via scheduled shared-seat group departures or exclusive private vehicle hire, coordinated around your darshan and travel schedule.',
    image: '/images/destinations/tirupati-tirumala-hills.webp',
    imageAlt: 'Tirumala hills and temple skyline in Tirupati, Andhra Pradesh',
  },
  {
    id: 'sabarimala',
    name: 'Sabarimala',
    packageId: 'tirupati-sabarimala',
    region: 'Kerala — Western Ghats Forest Reserve',
    tagline: 'Misty highland forest routes through the scenic Periyar ranges.',
    overview:
      'Separate Kerala pilgrimage corridor toward Pamba staging hubs—bookable via scheduled group yatra seats or private group quotation.',
    image: '/images/destinations/sabarimala-misty-forest.webp',
    imageAlt: 'Misty green forested mountains of the Western Ghats near Sabarimala, Kerala',
  },
  {
    id: 'goa',
    name: 'Goa',
    packageId: 'goa-araku',
    region: 'Konkan Coast — Arabian Sea',
    tagline: 'Palm-fringed beaches, coastal forts, and golden-hour shoreline drives.',
    overview:
      'Cross-Deccan coastal road travel for friend groups and families—join a scheduled group departure or request a custom private vehicle quote.',
    image: '/images/destinations/goa-golden-coast.webp',
    imageAlt: 'Palm trees and calm coastal bay beach in South Goa',
  },
  {
    id: 'araku-valley',
    name: 'Araku Valley',
    packageId: 'goa-araku',
    region: 'Andhra Pradesh — Eastern Ghats',
    tagline: 'Cloud-draped valley bends, coffee estates, and cool mountain air.',
    overview:
      'Hill-ready road journeys through Ananthagiri ghat curves—choose shared seats from Visakhapatnam or an exclusive multi-day family vehicle.',
    image: '/images/destinations/araku-valley-hills.webp',
    imageAlt: 'Lush green hills and terraced valley scenery of Araku Valley',
  },
];

export const TOUR_PACKAGES: TourPackage[] = [
  {
    id: 'tirupati-sabarimala',
    title: 'Tirupati / Sabarimala',
    subtitle: 'Independent Pilgrimage Destination Options',
    destinations: ['Tirupati', 'Sabarimala'],
    configuredAmount: BUSINESS_CONFIG.pricing.packages['tirupati-sabarimala'].configuredAmount,
    pricingBasis: BUSINESS_CONFIG.pricing.packages['tirupati-sabarimala'].pricingBasis,
    priceBasisNote: BUSINESS_CONFIG.pricing.packages['tirupati-sabarimala'].priceBasisNote,
    availableModes: [...BUSINESS_CONFIG.pricing.packages['tirupati-sabarimala'].availableModes],
    recommendedVehicleId: 'innova-crysta',
    shortOverview:
      'Dedicated pilgrimage travel arrangements for Tirupati or Sabarimala individually—reserve seats on a scheduled group departure or request an exclusive family vehicle quote.',
    editorialOverview:
      'Tirupati and Sabarimala are offered as distinct destination itineraries (not combined unless explicitly requested). Choose the destination you are travelling to, then decide whether to join a scheduled shared departure or request an exclusive private Innova Crysta or 17-Seater Traveller quote.',
    heroImage: '/images/destinations/tirupati-ghat-road.webp',
    gallery: [
      {
        src: '/images/destinations/tirupati-ghat-road.webp',
        alt: 'Scenic winding ghat road ascending Tirumala hills in Tirupati',
        caption: 'Tirumala Ghat Ascent — Tirupati',
      },
      {
        src: '/images/destinations/tirupati-tirumala-hills.webp',
        alt: 'Sapthagiri hills surrounding Tirumala Venkateswara Temple',
        caption: 'Sapthagiri Range — Tirupati Temple Skyline',
      },
      {
        src: '/images/destinations/sabarimala-misty-forest.webp',
        alt: 'Dense forested Western Ghats mountains near Sabarimala, Kerala',
        caption: 'Western Ghats Forest Range — Sabarimala Corridor',
      },
    ],
    highlights: [
      'Select Tirupati or Sabarimala individually—never forced into one combined trip',
      'Choose scheduled group departure seats OR private vehicle quotation request',
      'Booking confirmations & sample itinerary documents generated cleanly',
      'Direct WhatsApp support to confirm darshan timings, halts & inclusions',
    ],
    disclaimer:
      '₹5,999 is displayed as a configurable starting reference price. Its pricing basis (per person, per vehicle, or per group), trip duration, darshan tickets, accommodation, meals, tolls, and permits are NOT automatically included and must be confirmed on enquiry.',
  },
  {
    id: 'goa-araku',
    title: 'Goa / Araku',
    subtitle: 'Coastal Bays & Eastern Ghats Valley Retreats',
    destinations: ['Goa', 'Araku Valley'],
    configuredAmount: BUSINESS_CONFIG.pricing.packages['goa-araku'].configuredAmount,
    pricingBasis: BUSINESS_CONFIG.pricing.packages['goa-araku'].pricingBasis,
    priceBasisNote: BUSINESS_CONFIG.pricing.packages['goa-araku'].priceBasisNote,
    availableModes: [...BUSINESS_CONFIG.pricing.packages['goa-araku'].availableModes],
    recommendedVehicleId: 'traveller-17',
    shortOverview:
      'Select Goa or Araku Valley separately—book individual seats on an upcoming group departure or request a custom private-hire quotation for your group.',
    editorialOverview:
      'Whether your group is planning a coastal drive to Goa or a scenic hill escape to Araku Valley, choose your destination independently and select your preferred travel model: reserve seats on an available departure or request a tailored vehicle hire quote.',
    heroImage: '/images/destinations/goa-golden-coast.webp',
    gallery: [
      {
        src: '/images/destinations/goa-golden-coast.webp',
        alt: 'Sunlit palm beach and calm bay waters in Goa',
        caption: 'Southern & Northern Coastal Bays — Goa',
      },
      {
        src: '/images/destinations/goa-palms-chapora.webp',
        alt: 'Palm-lined Vagator coastline and cliffside ocean view in Goa',
        caption: 'Vagator Palms & Konkan Shoreline — Goa',
      },
      {
        src: '/images/destinations/araku-coffee-plantations.webp',
        alt: 'Green hillside terrain of Araku Valley',
        caption: 'Eastern Ghats Hillsides — Araku Valley',
      },
      {
        src: '/images/destinations/araku-valley-hills.webp',
        alt: 'Panoramic green hills and cloudscape in Araku Valley',
        caption: 'Cloud-Draped Valley Views — Araku Valley',
      },
    ],
    highlights: [
      'Select Goa or Araku Valley independently',
      'Scheduled shared-seat departures available on select demo dates',
      'Private Innova Crysta & 17-Seater Traveller quote requests supported',
      'WhatsApp consultation for multi-day stay & route planning',
    ],
    disclaimer:
      '₹9,999 is displayed as a configurable starting reference price. Its pricing basis (per person, per vehicle, or per group), hotels, meals, sightseeing entry fees, tolls, and permits are unconfirmed and will be finalized directly via operator quotation.',
  },
];

export function getTourPackage(id: string | undefined): TourPackage | undefined {
  return TOUR_PACKAGES.find((p) => p.id === id);
}
