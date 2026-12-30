import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  Calculator,
  CarFront,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Copy,
  FileText,
  Headset,
  MapPin,
  MessageCircle,
  QrCode,
  Receipt,
  Route,
  ShieldCheck,
  Sparkles,
  Users,
  Wind,
} from 'lucide-react';
import { BUSINESS_CONFIG, type VehicleCategoryId } from '../../config/business';
import { useAppState } from '../../context/AppContext';
import { TOUR_PACKAGES } from '../../data/packages';
import { formatINR, buildWhatsAppUrl } from '../../utils/formatters';
import { generateQrDataUrl, getBookingDestinationUrl } from '../../utils/qrGenerator';
import { ResponsiveImage } from '../../components/common/ResponsiveImage';
import { HeroBookingWidget } from '../../components/booking/HeroBookingWidget';

gsap.registerPlugin(ScrollTrigger);

const TRUST_STRIP = [
  {
    icon: ClipboardCheck,
    title: 'Easy Booking',
    subtitle: 'Clear multi-step journey selection',
  },
  {
    icon: Calculator,
    title: 'Transparent Rates',
    subtitle: 'Upfront per-km base estimates',
  },
  {
    icon: Wind,
    title: 'Comfortable Travel',
    subtitle: 'AC Innova Crysta & Pushback Traveller',
  },
  {
    icon: Headset,
    title: 'Dedicated Travel Support',
    subtitle: 'Direct WhatsApp & desk coordination',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    icon: Route,
    title: 'Choose your journey',
    detail: 'Set your pickup city, destination, travel date, pickup window, and passenger count.',
  },
  {
    step: '02',
    icon: CarFront,
    title: 'Select your vehicle',
    detail: 'Pick between the 7-seater Innova Crysta or 17-seater pushback AC Traveller.',
  },
  {
    step: '03',
    icon: Calculator,
    title: 'Review your estimated fare',
    detail: 'See transparent per-km base pricing and the ₹2,000 advance demo split upfront.',
  },
  {
    step: '04',
    icon: CheckCircle2,
    title: 'Confirm your booking',
    detail: 'Receive your instant booking reference, sample itinerary, and downloadable receipt.',
  },
];

type AutomationTabId = 'confirmation' | 'itinerary' | 'receipt' | 'tripsheet';

export const HomePage: React.FC = () => {
  const { vehicleCategories, getCategoryAvailabilityStats, updateBookingDraft } = useAppState();
  const navigate = useNavigate();

  const pageRef = useRef<HTMLDivElement>(null);
  const [activeFleetGallery, setActiveFleetGallery] = useState<Record<VehicleCategoryId, number>>({
    'innova-crysta': 0,
    'traveller-17': 0,
  });
  const [automationTab, setAutomationTab] = useState<AutomationTabId>('confirmation');
  const [qrUrl, setQrUrl] = useState<string>('');
  const [copiedLink, setCopiedLink] = useState(false);

  const bookingTargetUrl = getBookingDestinationUrl();

  useEffect(() => {
    let active = true;
    generateQrDataUrl(bookingTargetUrl, '#101C35')
      .then((dataUrl) => {
        if (active) setQrUrl(dataUrl);
      })
      .catch(() => {
        // Ignore gracefully
      });
    return () => {
      active = false;
    };
  }, [bookingTargetUrl]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !pageRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 22,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.to('.hero-bg-pan', {
        scale: 1.07,
        duration: 14,
        ease: 'none',
        repeat: -1,
        yoyo: true,
      });

      gsap.from('.step-reveal', {
        scrollTrigger: {
          trigger: '.steps-grid',
          start: 'top 82%',
          once: true,
        },
        y: 24,
        opacity: 0,
        duration: 0.6,
        stagger: 0.12,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const handleBookVehicle = (vehicleId: VehicleCategoryId) => {
    updateBookingDraft({
      vehicleCategoryId: vehicleId,
      useIllustrativeQuote: false,
    });
    navigate('/book');
  };

  const handleBookPackage = (packageId: 'tirupati-sabarimala' | 'goa-araku', dest: string, vehId: VehicleCategoryId) => {
    updateBookingDraft({
      packageId,
      destination: dest,
      vehicleCategoryId: vehId,
      journeyType: 'Round Trip',
      useIllustrativeQuote: false,
    });
    navigate('/book');
  };

  const handleCopyBookingLink = async () => {
    try {
      await navigator.clipboard.writeText(bookingTargetUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const whatsappHref = buildWhatsAppUrl(
    BUSINESS_CONFIG.contact.whatsappNumber,
    `Hello ${BUSINESS_CONFIG.brand.name}, I would like to know more about booking a trip.`
  );

  return (
    <div ref={pageRef} className="overflow-x-hidden">
      {/* B. CINEMATIC HERO */}
      <section className="relative bg-[#0A1224] text-white pt-24 pb-10 sm:pt-28 sm:pb-16 lg:pt-32 lg:pb-20">
        {/* Background Image + Cinematic Gradient Overlay */}
        <div className="absolute inset-0 overflow-hidden">
          <img
            src="/images/hero/indian-highway-ghats-hero.webp"
            alt="Scenic winding Indian mountain highway passing through lush hills"
            className="hero-bg-pan h-full w-full object-cover object-center opacity-90"
            fetchPriority="high"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0A1224]/70 via-[#101C35]/45 to-[#101C35]/95" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A1224]/80 via-[#0A1224]/35 to-transparent" />
        </div>

        <div className="relative safe-container">
          <div className="max-w-3xl">
            <div className="hero-stagger inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[#E9F5EF] backdrop-blur-xs">
              <Compass className="h-3.5 w-3.5 text-[#D6AC60]" />
              <span>{BUSINESS_CONFIG.brand.name} • Outstation & Group Charter Booking</span>
            </div>

            <h1 className="hero-stagger mt-5 font-editorial text-4xl sm:text-5xl lg:text-6xl leading-[1.08] tracking-tight text-white">
              Your Journey Starts Here.
              <br />
              <span className="text-[#E9F5EF]">We Handle the Rest.</span>
            </h1>

            <p className="hero-stagger mt-4 sm:mt-5 max-w-2xl text-base sm:text-lg leading-relaxed text-white/85">
              From comfortable city transfers to unforgettable group journeys, discover the right
              ride, explore beautiful destinations, and book your next journey effortlessly.
            </p>

            <div className="hero-stagger mt-7 flex flex-col sm:flex-row gap-3.5">
              <Link
                to="/book"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#138A64] px-6 py-3 text-sm font-bold text-white shadow-lg hover:bg-[#0E6F50] transition-colors"
              >
                <span>Book Your Ride</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/fleet"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/20 transition-colors backdrop-blur-xs"
              >
                <span>Explore Our Fleet</span>
              </Link>
            </div>
          </div>

          {/* C. HERO BOOKING WIDGET */}
          <div className="hero-stagger mt-9 sm:mt-12">
            <HeroBookingWidget />
          </div>

          {/* Subtle scroll indicator */}
          <div className="mt-7 hidden sm:flex items-center justify-between text-xs text-white/70 pr-16">
            <a
              href="#trust-strip"
              className="inline-flex items-center gap-2 hover:text-white transition-colors"
            >
              <span className="inline-block h-5 w-3 rounded-full border border-white/40 p-0.5">
                <span className="block h-1.5 w-1.5 rounded-full bg-[#D6AC60] mx-auto animate-bounce" />
              </span>
              <span>Scroll to explore fleet, tour packages & fare estimator</span>
            </a>
            <span>Interactive Client Demonstration</span>
          </div>
        </div>
      </section>

      {/* D. TRUST AND VALUE STRIP */}
      <section id="trust-strip" className="border-b border-[#101C35]/10 bg-white">
        <div className="safe-container py-6 sm:py-8">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {TRUST_STRIP.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-start gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E9F5EF] text-[#138A64]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-[#101C35]">{item.title}</h2>
                    <p className="mt-0.5 text-xs text-[#687386] leading-relaxed">{item.subtitle}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* E. WHY TRAVEL WITH US (#about) */}
      <section id="about" className="py-16 sm:py-24 bg-[#FAFAF7]">
        <div className="safe-container">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <div className="relative">
                <ResponsiveImage
                  src="/images/hero/indian-roadtrip-experience.webp"
                  alt="Scenic national highway corridor for comfortable family and group road travel"
                  aspectClassName="aspect-[4/3] rounded-2xl shadow-lg"
                />
                <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-5 sm:right-5 rounded-xl border border-[#101C35]/10 bg-[#101C35] px-5 py-4 text-white shadow-xl max-w-xs">
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#D6AC60]">
                    Travel-First Operations
                  </p>
                  <p className="mt-1 text-sm font-semibold">
                    From quote estimate to digital itinerary & driver sheet — organized end to end.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 lg:pl-6">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#138A64]">
                Why Travel With Us
              </span>
              <h2 className="mt-2 font-editorial text-3xl sm:text-4xl lg:text-5xl text-[#101C35] leading-tight">
                Every Journey Deserves a Better Ride.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#687386]">
                Whether you are planning a family pilgrimage to Tirupati or coordinating a group
                holiday to Goa, road travel works best when vehicle comfort, fare clarity, and trip
                details are settled before departure.
              </p>

              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    title: 'Convenient Booking',
                    desc: 'Move from route selection to an organized booking summary in minutes.',
                  },
                  {
                    title: 'Comfortable Vehicles',
                    desc: 'Choose between air-conditioned 7-seater MPVs and 17-seater pushback coaches.',
                  },
                  {
                    title: 'Transparent Fare Estimates',
                    desc: 'Calculate indicative per-kilometre base fares upfront with no hidden math.',
                  },
                  {
                    title: 'Organized Arrangements',
                    desc: 'Digital confirmations, sample itineraries, and dispatch sheets kept together.',
                  },
                ].map((feature) => (
                  <div
                    key={feature.title}
                    className="rounded-xl border border-[#101C35]/10 bg-white p-4"
                  >
                    <h3 className="text-sm font-bold text-[#101C35] flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-[#138A64]" />
                      {feature.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#687386]">{feature.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* F. FLEET SHOWCASE PREVIEW */}
      <section className="py-16 sm:py-24 bg-white border-y border-[#101C35]/10">
        <div className="safe-container">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#138A64]">
                Our Primary Fleet
              </span>
              <h2 className="mt-2 font-editorial text-3xl sm:text-4xl lg:text-5xl text-[#101C35]">
                Find the Right Ride for Every Journey.
              </h2>
            </div>
            <Link
              to="/fleet"
              className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-[#138A64] hover:text-[#0E6F50]"
            >
              <span>Compare Full Fleet Specs</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 space-y-10">
            {vehicleCategories.map((veh, index) => {
              const stats = getCategoryAvailabilityStats(veh.id);
              const activeImgIdx = activeFleetGallery[veh.id] ?? 0;
              const currentImg = veh.gallery[activeImgIdx] || veh.gallery[0];
              const isReversed = index % 2 === 1;

              return (
                <article
                  key={veh.id}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-0 rounded-2xl border border-[#101C35]/12 bg-[#FAFAF7] overflow-hidden"
                >
                  {/* Large Automotive Photo Panel */}
                  <div
                    className={`lg:col-span-7 relative min-w-0 overflow-hidden ${
                      isReversed ? 'lg:order-2' : ''
                    }`}
                  >
                    <ResponsiveImage
                      src={currentImg.src}
                      alt={currentImg.alt}
                      objectPosition={currentImg.objectPosition}
                      aspectClassName="aspect-[16/10] sm:aspect-[16/9] lg:aspect-auto lg:h-full lg:min-h-[430px]"
                    />

                    {/* Gallery Switcher Overlay */}
                    <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-lg bg-[#101C35]/85 backdrop-blur-xs px-3 py-1.5 text-xs font-medium text-white">
                        {currentImg.caption}
                      </span>
                      <div className="flex gap-1.5 rounded-lg bg-[#101C35]/80 p-1 backdrop-blur-xs">
                        {veh.gallery.map((g, gIdx) => (
                          <button
                            key={g.src}
                            type="button"
                            onClick={() =>
                              setActiveFleetGallery((prev) => ({ ...prev, [veh.id]: gIdx }))
                            }
                            aria-label={`View ${veh.shortName} angle ${gIdx + 1}`}
                            className={`min-h-[32px] px-2.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                              activeImgIdx === gIdx
                                ? 'bg-[#138A64] text-white'
                                : 'text-white/80 hover:bg-white/15'
                            }`}
                          >
                            {gIdx === 0 ? 'Exterior' : gIdx === 1 ? 'Tour View' : 'Interior'}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Specs & Actions Panel */}
                  <div
                    className={`lg:col-span-5 min-w-0 p-6 sm:p-8 flex flex-col justify-between bg-[#FAFAF7] relative z-10 ${
                      isReversed ? 'lg:order-1' : ''
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                            stats.available > 0
                              ? 'bg-[#E9F5EF] text-[#0E6F50]'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          <span
                            className={`h-2 w-2 rounded-full ${
                              stats.available > 0 ? 'bg-[#138A64]' : 'bg-amber-500'
                            }`}
                          />
                          {stats.available > 0
                            ? `${stats.available} Unit${stats.available > 1 ? 's' : ''} Available (Demo)`
                            : 'High Demand — Enquire Schedule'}
                        </span>
                        <span className="text-xs font-semibold text-[#687386]">
                          Base Rate
                        </span>
                      </div>

                      <div className="mt-4 flex items-baseline justify-between gap-3">
                        <h3 className="font-editorial text-2xl sm:text-3xl text-[#101C35]">
                          {veh.name}
                        </h3>
                        <p className="text-2xl font-extrabold text-[#138A64] shrink-0">
                          ₹{veh.ratePerKm}
                          <span className="text-xs font-semibold text-[#687386]">/km</span>
                        </p>
                      </div>

                      <p className="mt-3 text-sm leading-relaxed text-[#687386]">
                        {veh.description}
                      </p>

                      {/* Core Badges */}
                      <div className="mt-5 grid grid-cols-2 gap-2.5 text-xs">
                        <div className="rounded-lg border border-[#101C35]/10 bg-white px-3 py-2.5 flex items-center gap-2">
                          <Users className="h-4 w-4 text-[#138A64] shrink-0" />
                          <span className="font-semibold text-[#101C35]">{veh.seats} Seats</span>
                        </div>
                        <div className="rounded-lg border border-[#101C35]/10 bg-white px-3 py-2.5 flex items-center gap-2">
                          <Wind className="h-4 w-4 text-[#138A64] shrink-0" />
                          <span className="font-semibold text-[#101C35]">Air Conditioned</span>
                        </div>
                      </div>

                      <ul className="mt-4 space-y-1.5 text-xs text-[#18294A]">
                        {veh.amenities.slice(0, 3).map((item) => (
                          <li key={item} className="flex items-center gap-2">
                            <Check className="h-3.5 w-3.5 text-[#138A64] shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-7 flex flex-col sm:flex-row gap-3">
                      <button
                        type="button"
                        onClick={() => handleBookVehicle(veh.id)}
                        className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#138A64] px-5 text-sm font-bold text-white hover:bg-[#0E6F50] transition-colors cursor-pointer"
                      >
                        <span>Book Vehicle</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                      <Link
                        to={`/fleet/${veh.id}`}
                        className="inline-flex min-h-[46px] items-center justify-center rounded-xl border border-[#101C35]/15 bg-white px-5 text-sm font-semibold text-[#101C35] hover:bg-[#E9F5EF] transition-colors"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* G. TOUR PACKAGE SHOWCASE (Editorial layout) */}
      <section className="py-16 sm:py-24 bg-[#FAFAF7]">
        <div className="safe-container">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#138A64]">
                Featured Journeys
              </span>
              <h2 className="mt-2 font-editorial text-3xl sm:text-4xl lg:text-5xl text-[#101C35]">
                Curated Pilgrimage & Getaway Circuits.
              </h2>
              <p className="mt-2 text-sm text-[#687386]">
                Displayed package rates represent indicative starting prices. Reach out to confirm
                specific route plans, schedule durations, and vehicle choices.
              </p>
            </div>
            <Link
              to="/packages"
              className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-[#138A64] hover:text-[#0E6F50]"
            >
              <span>All Destinations</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-8">
            {TOUR_PACKAGES.map((pkg) => (
              <article
                key={pkg.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#101C35]/12 bg-white shadow-xs"
              >
                <div className="relative overflow-hidden">
                  <ResponsiveImage
                    src={pkg.heroImage}
                    alt={`${pkg.title} featured destination landscape`}
                    aspectClassName="aspect-[16/10]"
                    imgClassName="transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A1224]/85 via-[#0A1224]/25 to-transparent" />
                  <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-end justify-between gap-3 text-white">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#D6AC60]">
                        {pkg.subtitle}
                      </span>
                      <h3 className="mt-1 font-editorial text-2xl sm:text-3xl">{pkg.title}</h3>
                    </div>
                    <div className="rounded-xl bg-[#101C35]/90 backdrop-blur-xs border border-white/15 px-3.5 py-2 text-right">
                      <span className="block text-[10px] uppercase tracking-wider text-white/75">
                        Indicative From
                      </span>
                      <span className="text-xl font-extrabold text-[#E9F5EF]">
                        {formatINR(pkg.startingPrice)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex-1 p-6 sm:p-7 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {pkg.destinations.map((dest) => (
                        <span
                          key={dest}
                          className="inline-flex items-center gap-1 rounded-full bg-[#FAFAF7] border border-[#101C35]/10 px-3 py-1 text-xs font-semibold text-[#18294A]"
                        >
                          <MapPin className="h-3 w-3 text-[#138A64]" />
                          {dest}
                        </span>
                      ))}
                    </div>
                    <p className="text-sm leading-relaxed text-[#687386]">{pkg.shortOverview}</p>
                    <p className="mt-3 text-xs text-[#687386]/90 italic">
                      {pkg.priceBasisNote}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-col sm:flex-row gap-3">
                    <Link
                      to={`/packages/${pkg.id}`}
                      className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#101C35] px-5 text-sm font-bold text-white hover:bg-[#18294A] transition-colors"
                    >
                      <span>Explore Package</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={() =>
                        handleBookPackage(pkg.id, pkg.destinations[0], pkg.recommendedVehicleId)
                      }
                      className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl border border-[#138A64] bg-[#E9F5EF] px-5 text-sm font-bold text-[#0E6F50] hover:bg-[#138A64] hover:text-white transition-colors cursor-pointer"
                    >
                      <span>Enquire / Book</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* H. FARE CALCULATOR PREVIEW */}
      <section className="relative overflow-hidden bg-[#101C35] text-white py-16 sm:py-24">
        <div className="safe-container grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#D6AC60]/30 bg-[#D6AC60]/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#D6AC60]">
              <Calculator className="h-3.5 w-3.5" />
              Instant Fare Estimator
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl leading-tight">
              Know Your Fare Before You Go.
            </h2>
            <p className="text-base text-white/80 leading-relaxed max-w-xl">
              Choose your route and vehicle to get an instant estimated fare. Compare Innova Crysta
              (₹{vehicleCategories[0]?.ratePerKm}/km) and 17-Seater Traveller (₹
              {vehicleCategories[1]?.ratePerKm}/km), inspect illustrative route examples like
              Hyderabad → Tirupati (₹14,200), and proceed directly into booking.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link
                to="/book"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#138A64] px-6 py-3 text-sm font-bold text-white hover:bg-[#0E6F50] transition-colors"
              >
                <span>Calculate Your Fare</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={() => {
                  updateBookingDraft({
                    pickup: BUSINESS_CONFIG.pricing.illustrativeQuote.pickup,
                    destination: BUSINESS_CONFIG.pricing.illustrativeQuote.destination,
                    journeyType: BUSINESS_CONFIG.pricing.illustrativeQuote.journeyType,
                    vehicleCategoryId: BUSINESS_CONFIG.pricing.illustrativeQuote.vehicleId,
                    distanceKm: BUSINESS_CONFIG.pricing.illustrativeQuote.illustrativeDistanceKm,
                    useIllustrativeQuote: true,
                  });
                  navigate('/book');
                }}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/5 px-5 py-3 text-sm font-semibold text-white hover:bg-white/15 transition-colors cursor-pointer"
              >
                <span>Preview Hyderabad → Tirupati (₹14,200)</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-white/15 bg-[#18294A] p-4 sm:p-6 shadow-2xl">
              <ResponsiveImage
                src="/images/experiences/fare-road-journey.webp"
                alt="Western Ghats scenic highway route"
                aspectClassName="aspect-[16/9] rounded-xl"
              />
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                <div className="rounded-xl bg-[#101C35]/70 p-3.5 border border-white/10">
                  <span className="text-[11px] text-white/60 block">Example Route</span>
                  <span className="font-bold text-white">Hyderabad → Tirupati</span>
                </div>
                <div className="rounded-xl bg-[#101C35]/70 p-3.5 border border-white/10">
                  <span className="text-[11px] text-white/60 block">Illustrative Quote</span>
                  <span className="font-bold text-[#D6AC60]">
                    {formatINR(BUSINESS_CONFIG.pricing.illustrativeQuote.illustrativeTotal)}
                  </span>
                </div>
                <div className="rounded-xl bg-[#101C35]/70 p-3.5 border border-white/10">
                  <span className="text-[11px] text-white/60 block">Booking Advance</span>
                  <span className="font-bold text-[#E9F5EF]">
                    {formatINR(BUSINESS_CONFIG.booking.defaultAdvanceAmount)} (Demo)
                  </span>
                </div>
              </div>
              <p className="mt-3 text-[11px] text-white/65">
                Illustrative preview only. Highway tolls, parking, and driver allowances are
                confirmed separately prior to travel.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* I. HOW BOOKING WORKS */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="safe-container">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#138A64]">
              Simple Booking Workflow
            </span>
            <h2 className="mt-2 font-editorial text-3xl sm:text-4xl text-[#101C35]">
              Four Clear Steps from Enquiry to Departure.
            </h2>
          </div>

          <div className="steps-grid mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.step}
                  className="step-reveal relative rounded-2xl border border-[#101C35]/10 bg-[#FAFAF7] p-6"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#101C35] text-white">
                      <Icon className="h-5 w-5 text-[#D6AC60]" />
                    </div>
                    <span className="font-editorial text-2xl text-[#101C35]/25">{step.step}</span>
                  </div>
                  <h3 className="mt-5 text-base font-bold text-[#101C35]">{step.title}</h3>
                  <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#687386]">
                    {step.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* J. AUTOMATION SHOWCASE */}
      <section className="py-16 sm:py-24 bg-[#FAFAF7] border-t border-[#101C35]/10">
        <div className="safe-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#138A64]">
                <Sparkles className="h-3.5 w-3.5" />
                Digital Trip Coordination
              </span>
              <h2 className="mt-2 font-editorial text-3xl sm:text-4xl text-[#101C35]">
                Everything Organized. Before You Even Start.
              </h2>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#687386]">
                Explore examples of the digital booking experience generated directly in your
                browser—keeping guests and dispatch synchronized without paperwork clutter.
              </p>

              <div className="mt-6 space-y-2.5">
                {[
                  {
                    id: 'confirmation' as const,
                    icon: CheckCircle2,
                    label: 'Digital Booking Confirmation',
                    sub: 'Instant reference, route & advance summary',
                  },
                  {
                    id: 'itinerary' as const,
                    icon: FileText,
                    label: 'Itinerary Document',
                    sub: 'Structured schedule & pickup milestones',
                  },
                  {
                    id: 'receipt' as const,
                    icon: Receipt,
                    label: 'Payment Receipt',
                    sub: 'Clear simulated advance & balance overview',
                  },
                  {
                    id: 'tripsheet' as const,
                    icon: ShieldCheck,
                    label: 'Driver Trip Sheet',
                    sub: 'Dispatch vehicle & driver coordination slip',
                  },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = automationTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setAutomationTab(tab.id)}
                      className={`flex w-full min-h-[56px] items-center gap-3.5 rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                        active
                          ? 'border-[#138A64] bg-white shadow-sm'
                          : 'border-[#101C35]/10 bg-white/60 hover:bg-white'
                      }`}
                    >
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                          active
                            ? 'bg-[#138A64] text-white'
                            : 'bg-[#E9F5EF] text-[#138A64]'
                        }`}
                      >
                        <Icon className="h-4.5 w-4.5" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#101C35]">{tab.label}</p>
                        <p className="text-xs text-[#687386]">{tab.sub}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-6">
                <Link
                  to="/admin/documents"
                  className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-[#138A64] hover:text-[#0E6F50]"
                >
                  <span>Preview Live WhatsApp Automation Demo in Admin</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Interactive Digital Artifact Preview Card */}
            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-[#101C35]/15 bg-white p-5 sm:p-8 shadow-lg">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#101C35]/10 pb-4">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#138A64]">
                      Example Digital Output (Demo)
                    </span>
                    <h3 className="text-lg font-bold text-[#101C35] mt-0.5">
                      {automationTab === 'confirmation' && 'Digital Booking Confirmation — SRN-26101'}
                      {automationTab === 'itinerary' && 'Sample Route Itinerary — Hyderabad → Tirupati'}
                      {automationTab === 'receipt' && 'Simulated Advance Payment Receipt'}
                      {automationTab === 'tripsheet' && 'Driver Dispatch Trip Sheet — TRIP-201'}
                    </h3>
                  </div>
                  <span className="rounded-full bg-[#E9F5EF] px-3 py-1 text-xs font-bold text-[#0E6F50]">
                    Browser Preview
                  </span>
                </div>

                {automationTab === 'confirmation' && (
                  <div className="mt-5 space-y-4 text-sm">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl bg-[#FAFAF7] p-4 border border-[#101C35]/10">
                      <div>
                        <span className="text-xs text-[#687386] block">Route & Type</span>
                        <span className="font-bold text-[#101C35]">
                          Hyderabad → Tirupati (Round Trip)
                        </span>
                      </div>
                      <div>
                        <span className="text-xs text-[#687386] block">Selected Vehicle</span>
                        <span className="font-bold text-[#101C35]">
                          Toyota Innova Crysta (7 Seats)
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between border-t border-[#101C35]/10 pt-4">
                      <span className="text-[#687386]">Illustrative Quote / Advance Logged</span>
                      <span className="font-bold text-[#138A64]">₹14,200 / ₹2,000 Demo</span>
                    </div>
                  </div>
                )}

                {automationTab === 'itinerary' && (
                  <div className="mt-5 space-y-3 text-sm">
                    {[
                      '05:30 AM — Doorstep pickup coordination in Hyderabad',
                      'Highway corridor via NH44 with guest comfort stops on request',
                      'Tirupati / Tirumala drop & return pickup synchronized with dispatch desk',
                    ].map((line, i) => (
                      <div
                        key={line}
                        className="flex items-start gap-3 rounded-xl bg-[#FAFAF7] p-3.5 border border-[#101C35]/10"
                      >
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#101C35] text-[11px] font-bold text-white">
                          {i + 1}
                        </span>
                        <span className="text-[#101C35] font-medium">{line}</span>
                      </div>
                    ))}
                  </div>
                )}

                {automationTab === 'receipt' && (
                  <div className="mt-5 divide-y divide-[#101C35]/10 rounded-xl border border-[#101C35]/10 text-sm">
                    <div className="flex justify-between p-3.5">
                      <span className="text-[#687386]">Estimated Base Fare (Illustrative)</span>
                      <span className="font-bold text-[#101C35]">₹14,200</span>
                    </div>
                    <div className="flex justify-between p-3.5 bg-[#E9F5EF]/60">
                      <span className="text-[#0E6F50] font-semibold">
                        Simulated Advance Payment
                      </span>
                      <span className="font-bold text-[#0E6F50]">₹2,000</span>
                    </div>
                    <div className="flex justify-between p-3.5">
                      <span className="text-[#687386]">Remaining Balance Estimate</span>
                      <span className="font-bold text-[#101C35]">₹12,200</span>
                    </div>
                  </div>
                )}

                {automationTab === 'tripsheet' && (
                  <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <div className="rounded-xl bg-[#FAFAF7] p-4 border border-[#101C35]/10">
                      <span className="text-xs text-[#687386] block">Assigned Fleet Unit</span>
                      <span className="font-bold text-[#101C35]">
                        Innova Crysta — Unit 01 (IC-DEMO-01)
                      </span>
                    </div>
                    <div className="rounded-xl bg-[#FAFAF7] p-4 border border-[#101C35]/10">
                      <span className="text-xs text-[#687386] block">Assigned Driver (Demo)</span>
                      <span className="font-bold text-[#101C35]">
                        Ramesh K. (+91 90000 10101)
                      </span>
                    </div>
                  </div>
                )}

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#101C35]/10 pt-4">
                  <span className="text-xs text-[#687386]">
                    Example digital preview — try a booking to generate your own downloadable PDFs.
                  </span>
                  <Link
                    to="/book"
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-[#101C35] px-4 text-xs font-bold text-white hover:bg-[#18294A]"
                  >
                    <span>Generate Yours in Demo</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* K. QR SCAN-TO-BOOK SECTION */}
      <section className="py-16 sm:py-20 bg-white border-t border-[#101C35]/10">
        <div className="safe-container">
          <div className="rounded-3xl border border-[#101C35]/12 bg-[#FAFAF7] p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#E9F5EF] px-3 py-1 text-xs font-bold text-[#0E6F50]">
                <QrCode className="h-3.5 w-3.5" />
                Mobile Instant Access
              </span>
              <h2 className="font-editorial text-3xl sm:text-4xl text-[#101C35]">
                Scan to Open the Booking Page on Any Phone.
              </h2>
              <p className="text-sm sm:text-base text-[#687386] leading-relaxed max-w-xl">
                Designed for WhatsApp shares, visiting cards, and office reception desks. Point any
                smartphone camera at the QR code to launch the mobile booking & fare estimator
                directly.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <div className="rounded-xl border border-[#101C35]/15 bg-white px-3.5 py-2.5 text-xs font-mono text-[#18294A] break-all">
                  {bookingTargetUrl}
                </div>
                <button
                  type="button"
                  onClick={handleCopyBookingLink}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#101C35]/15 bg-white px-4 text-xs font-bold text-[#101C35] hover:bg-[#E9F5EF] cursor-pointer"
                >
                  {copiedLink ? (
                    <>
                      <Check className="h-4 w-4 text-[#138A64]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      <span>Copy Link</span>
                    </>
                  )}
                </button>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#138A64] px-4 text-xs font-bold text-white hover:bg-[#0E6F50]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Share via WhatsApp</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col items-center">
              <div className="rounded-2xl border border-[#101C35]/15 bg-white p-5 shadow-md text-center">
                {qrUrl ? (
                  <img
                    src={qrUrl}
                    alt={`QR code linking to ${bookingTargetUrl}`}
                    width={208}
                    height={208}
                    className="h-48 w-48 sm:h-52 sm:w-52 mx-auto"
                  />
                ) : (
                  <div className="h-48 w-48 flex items-center justify-center bg-[#FAFAF7] text-xs text-[#687386]">
                    Generating QR...
                  </div>
                )}
                <p className="mt-3 text-xs font-bold uppercase tracking-wider text-[#101C35]">
                  {BUSINESS_CONFIG.brand.name}
                </p>
                <p className="text-[11px] text-[#687386]">Scan to Book Your Ride</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
