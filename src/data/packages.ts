import { BUSINESS_CONFIG } from '../config/business';
import type { DestinationHighlight, TourPackage } from '../types';

export const DESTINATION_HIGHLIGHTS: DestinationHighlight[] = [
  {
    id: 'tirupati',
    name: 'Tirupati',
    region: 'Andhra Pradesh — Sapthagiri Hills',
    tagline: 'Sacred seven-hill ascent and timeless temple architecture.',
    overview:
      'Smooth, coordinated road transfers up the Tirumala ghat corridors for families and group yatras, with flexible pickup timing configured on enquiry.',
    image: '/images/destinations/tirupati-tirumala-hills.webp',
    imageAlt: 'Tirumala hills and temple skyline in Tirupati, Andhra Pradesh',
  },
  {
    id: 'sabarimala',
    name: 'Sabarimala',
    region: 'Kerala — Western Ghats Forest Reserve',
    tagline: 'Misty highland forest routes through the scenic Periyar ranges.',
    overview:
      'Reliable group and family highway transport toward Kerala pilgrimage staging hubs, scheduled around your yatra calendar and group size.',
    image: '/images/destinations/sabarimala-misty-forest.webp',
    imageAlt: 'Misty green forested mountains of the Western Ghats near Sabarimala, Kerala',
  },
  {
    id: 'goa',
    name: 'Goa',
    region: 'Konkan Coast — Arabian Sea',
    tagline: 'Palm-fringed beaches, coastal forts, and golden-hour shoreline drives.',
    overview:
      'Effortless multi-passenger road journeys across the Deccan and Western Ghats to North and South Goa coastal circuits.',
    image: '/images/destinations/goa-golden-coast.webp',
    imageAlt: 'Palm trees and calm coastal bay beach in South Goa',
  },
  {
    id: 'araku-valley',
    name: 'Araku Valley',
    region: 'Andhra Pradesh — Eastern Ghats',
    tagline: 'Cloud-draped valley bends, coffee estates, and cool mountain air.',
    overview:
      'Comfortable hill-ready vehicles suited for the winding Ananthagiri ghat climbs and scenic viewpoints across Araku Valley.',
    image: '/images/destinations/araku-valley-hills.webp',
    imageAlt: 'Lush green hills and terraced valley scenery of Araku Valley',
  },
];

export const TOUR_PACKAGES: TourPackage[] = [
  {
    id: 'tirupati-sabarimala',
    title: 'Tirupati / Sabarimala',
    subtitle: 'Sacred Pilgrimage & Highland Yatra Routes',
    destinations: ['Tirupati', 'Sabarimala'],
    startingPrice: BUSINESS_CONFIG.pricing.packages['tirupati-sabarimala'].startingPrice,
    priceBasisNote: 'Indicative starting price — contact us to confirm full schedule & vehicle basis',
    recommendedVehicleId: 'innova-crysta',
    shortOverview:
      'Thoughtfully coordinated travel options for families and pilgrim groups heading to Tirupati or Sabarimala, with comfortable air-conditioned rides.',
    editorialOverview:
      'Whether planning an intimate family darshan ascent to Tirupati or organizing a unified group yatra toward Sabarimala through the Western Ghats, Suranna Travels provides dependable vehicles and organized booking confirmations. Exact itinerary timings, vehicle allocation, and route charges are tailored on enquiry.',
    heroImage: '/images/destinations/tirupati-ghat-road.webp',
    gallery: [
      {
        src: '/images/destinations/tirupati-ghat-road.webp',
        alt: 'Scenic winding ghat road ascending Tirumala hills in Tirupati',
        caption: 'Tirumala Ghat Ascent — Tirupati Corridor',
      },
      {
        src: '/images/destinations/tirupati-tirumala-hills.webp',
        alt: 'Sapthagiri hills surrounding Tirumala Venkateswara Temple',
        caption: 'Sapthagiri Range — Tirumala Skyline',
      },
      {
        src: '/images/destinations/sabarimala-misty-forest.webp',
        alt: 'Dense forested Western Ghats mountains near Sabarimala, Kerala',
        caption: 'Western Ghats Forest Range — Sabarimala Route',
      },
    ],
    highlights: [
      'Choice of 7-seater Innova Crysta or 17-seater Pushback Traveller',
      'Digital booking confirmation & printable sample itinerary preview',
      'Configurable pickup city, date, and group passenger count',
      'Direct WhatsApp enquiry support for custom pilgrimage schedules',
    ],
    disclaimer:
      '₹3,999 is displayed as an indicative starting price only. Final package pricing, duration, route stops, tolls, state permits, and inclusions are confirmed directly upon enquiry.',
  },
  {
    id: 'goa-araku',
    title: 'Goa / Araku',
    subtitle: 'Coastal Escapes & Eastern Ghats Valley Retreats',
    destinations: ['Goa', 'Araku Valley'],
    startingPrice: BUSINESS_CONFIG.pricing.packages['goa-araku'].startingPrice,
    priceBasisNote: 'Indicative starting price — contact us to confirm full schedule & vehicle basis',
    recommendedVehicleId: 'traveller-17',
    shortOverview:
      'Curated road-trip mobility for friend groups and families exploring Goa’s golden coastline or the misty hills of Araku Valley.',
    editorialOverview:
      'Trade cramped schedules for open-road freedom. Travel together to the palm-shaded coves and heritage forts of Goa, or wind upward through coffee plantations and misty valleys in Araku. Share your preferred dates and group size to receive a transparent route plan and vehicle quote.',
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
        alt: 'Green coffee estates and misty slopes in Araku Valley',
        caption: 'Coffee Estates & Ghat Curves — Araku Valley',
      },
      {
        src: '/images/destinations/araku-valley-hills.webp',
        alt: 'Panoramic green hills of Araku Valley in Andhra Pradesh',
        caption: 'Eastern Ghats Panorama — Araku Valley',
      },
    ],
    highlights: [
      'Spacious luggage & pushback seating ideal for group getaways',
      'Transparent per-km base fare estimator before booking',
      'Advance slot reservation with instant booking reference',
      'Direct WhatsApp consultation for custom trip plans',
    ],
    disclaimer:
      '₹4,999 is displayed as an indicative starting price only. Trip duration, accommodation, meals, sightseeing halts, and interstate charges are not automatically included and must be confirmed via enquiry.',
  },
];

export function getTourPackage(id: string | undefined): TourPackage | undefined {
  return TOUR_PACKAGES.find((p) => p.id === id);
}
