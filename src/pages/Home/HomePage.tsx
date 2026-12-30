import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  Calendar,
  CarFront,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  Compass,
  Copy,
  FileText,
  Headset,
  MapPin,
  MessageCircle,
  QrCode,
  Receipt,
  ShieldCheck,
  Sparkles,
  Ticket,
  Users,
  Wind,
} from 'lucide-react';
import { BUSINESS_CONFIG } from '../../config/business';
import { useAppState } from '../../hooks/useAppState';
import { DESTINATION_HIGHLIGHTS, TOUR_PACKAGES } from '../../data/packages';
import { buildWhatsAppUrl, formatDisplayDate, formatDisplayTime, formatINR } from '../../utils/formatters';
import { generateQrDataUrl, getBookingDestinationUrl } from '../../utils/qrGenerator';
import { ResponsiveImage } from '../../components/common/ResponsiveImage';

gsap.registerPlugin(ScrollTrigger);

type AutomationTabId = 'shared' | 'quote' | 'itinerary' | 'receipt';

export const HomePage: React.FC = () => {
  const {
    departures,
    vehicleCategories,
    getDepartureAvailability,
    updateSharedSeatDraft,
    updatePrivateHireDraft,
  } = useAppState();

  const navigate = useNavigate();
  const pageRef = useRef<HTMLDivElement>(null);

  const [activeFleetGallery, setActiveFleetGallery] = useState<Record<string, number>>({
    'innova-crysta': 0,
    'traveller-17': 0,
  });
  const [automationTab, setAutomationTab] = useState<AutomationTabId>('shared');
  const [qrUrl, setQrUrl] = useState<string>('');
  const [copiedLink, setCopiedLink] = useState(false);

  const bookingTargetUrl = getBookingDestinationUrl();

  useEffect(() => {
    let active = true;
    generateQrDataUrl(bookingTargetUrl, '#101C35')
      .then((dataUrl) => {
        if (active) setQrUrl(dataUrl);
      })
      .catch(() => {});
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
        duration: 0.7,
        stagger: 0.09,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.to('.hero-bg-pan', {
        scale: 1.06,
        duration: 15,
        ease: 'none',
        repeat: -1,
        yoyo: true,
      });

      gsap.from('.step-reveal', {
        scrollTrigger: {
          trigger: '.steps-grid',
          start: 'top 84%',
          once: true,
        },
        y: 20,
        opacity: 0,
        duration: 0.55,
        stagger: 0.1,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const openDepartures = departures.filter(
    (d) => d.status !== 'Cancelled (Demo)' && d.status !== 'Departed (Demo)'
  );

  const handleBookDepartureSeats = (depId: string, origin: string, destination: string) => {
    updateSharedSeatDraft({
      departureId: depId,
      origin,
      destination,
    });
    navigate(`/book/seats?departure=${encodeURIComponent(depId)}`);
  };

  const handleRequestPrivateVehicle = (vehId: 'innova-crysta' | 'traveller-17') => {
    updatePrivateHireDraft({ vehicleCategoryId: vehId });
    navigate(`/book/private?vehicle=${vehId}`);
  };

  const handleCopyBookingLink = async () => {
    try {
      await navigator.clipboard.writeText(bookingTargetUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Ignore
    }
  };

  const whatsappHref = buildWhatsAppUrl(
    BUSINESS_CONFIG.contact.whatsappNumber,
    `Hello ${BUSINESS_CONFIG.brand.name}, I would like to enquire about booking seats, a private vehicle, or a destination package.`
  );

  return (
    <div ref={pageRef} className="overflow-x-hidden">
      {/* 1. ARCHITECTURAL EDITORIAL HERO (LIGHT CANVAS + DAYLIGHT PHOTOGRAPHY) */}
      <section className="relative bg-[#FAFAF7] border-b border-[#101C35]/10">
        <div className="safe-container py-10 sm:py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Column: Pure Editorial Typography & Direct Journeys */}
            <div className="lg:col-span-6 flex flex-col justify-between">
              <div>
                <div className="hero-stagger flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.2em] text-[#687386]">
                  <span className="h-px w-7 bg-[#138A64]" />
                  <span>{BUSINESS_CONFIG.brand.name} • Intercity &amp; Group Travel</span>
                </div>

                <h1 className="hero-stagger mt-5 font-editorial text-4xl sm:text-5xl lg:text-[3.65rem] leading-[1.04] tracking-tight text-[#101C35]">
                  Wherever You&apos;re Headed,{' '}
                  <span className="italic text-[#138A64]">
                    There&apos;s a Better Way to Get There.
                  </span>
                </h1>

                <p className="hero-stagger mt-5 max-w-lg text-base sm:text-lg leading-relaxed text-[#525D70]">
                  Reserve individual coach seats on scheduled journeys, charter a private Innova
                  Crysta or 17-Seater Traveller, or curate a package around your dates.
                </p>

                <div className="hero-stagger mt-8 flex flex-wrap items-center gap-4">
                  <Link
                    to="/book"
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#138A64] px-7 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#0E6F50] transition-colors"
                  >
                    <span>Book Your Ride</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/fleet"
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#101C35]/20 bg-white px-6 py-3 text-sm font-bold text-[#101C35] hover:border-[#101C35]/40 transition-colors"
                  >
                    <span>View Our Fleet</span>
                  </Link>
                </div>
              </div>

              {/* Clean Swiss-Style Hairline Journey Ledger */}
              <div className="hero-stagger mt-10 pt-6 border-t border-[#101C35]/12 grid grid-cols-3 gap-4 sm:gap-6">
                <Link to="/book/seats" className="group block">
                  <span className="text-[11px] font-mono font-bold text-[#138A64]">01</span>
                  <p className="mt-0.5 text-xs sm:text-sm font-bold text-[#101C35] group-hover:text-[#138A64] transition-colors">
                    Shared Seats
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#687386]">
                    {openDepartures.length} open departures
                  </p>
                </Link>

                <Link to="/book/private" className="group block">
                  <span className="text-[11px] font-mono font-bold text-[#138A64]">02</span>
                  <p className="mt-0.5 text-xs sm:text-sm font-bold text-[#101C35] group-hover:text-[#138A64] transition-colors">
                    Private Fleet
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#687386]">7 &amp; 17-Seater AC</p>
                </Link>

                <Link to="/book/package" className="group block">
                  <span className="text-[11px] font-mono font-bold text-[#138A64]">03</span>
                  <p className="mt-0.5 text-xs sm:text-sm font-bold text-[#101C35] group-hover:text-[#138A64] transition-colors">
                    Tour Packages
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#687386]">4 Destinations</p>
                </Link>
              </div>
            </div>

            {/* Right Column: Clean Daylight Architectural Photo Composition */}
            <div className="lg:col-span-6 space-y-3.5">
              <div className="overflow-hidden rounded-2xl border border-[#101C35]/10 bg-white shadow-sm">
                <img
                  src="/images/experiences/fare-road-journey.webp"
                  alt="Winding scenic Indian mountain road through emerald tea plantations under soft mist"
                  className="hero-bg-pan w-full aspect-[16/10] object-cover object-center"
                  fetchPriority="high"
                />
              </div>

              <div className="grid grid-cols-12 gap-3.5 items-stretch">
                <div className="col-span-7 overflow-hidden rounded-2xl border border-[#101C35]/10 bg-white shadow-sm">
                  <img
                    src="/images/destinations/araku-valley-hills.webp"
                    alt="Sunlit green hills and scenic countryside along the Araku route"
                    className="w-full h-full aspect-[16/10] object-cover"
                  />
                </div>
                <Link
                  to="/book/private"
                  className="col-span-5 rounded-2xl bg-[#101C35] text-white p-4 sm:p-5 flex flex-col justify-between hover:bg-[#18294A] transition-colors"
                >
                  <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#D6AC60]">
                    Custom Quotes
                  </span>
                  <div>
                    <p className="font-editorial text-lg sm:text-xl leading-snug">
                      Every route quoted upfront.
                    </p>
                    <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#E9F5EF]">
                      Plan private trip <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. THREE PRIMARY TRAVEL CHOICES */}
      <section id="travel-options" className="relative py-14 sm:py-20 bg-white border-b border-[#101C35]/10">
        <div className="safe-container space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Choice 1 — Featured large split panel: BOOK A SEAT */}
            <article className="lg:col-span-6 rounded-2xl border border-[#101C35]/12 bg-white shadow-xl overflow-hidden flex flex-col justify-between">
              <div className="relative">
                <ResponsiveImage
                  src="/images/fleet/traveller-17-highway-tour.webp"
                  alt="17-Seater Traveller coach operating a scheduled group highway journey"
                  aspectClassName="aspect-[16/9]"
                />
                <span className="absolute top-4 left-4 rounded-lg bg-[#138A64] px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white">
                  Option 01 • Shared Travel
                </span>
              </div>
              <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#138A64]">
                    <Ticket className="h-4 w-4" />
                    <span>Solo Travellers & Small Groups</span>
                  </div>
                  <h2 className="mt-2 font-editorial text-2xl sm:text-3xl text-[#101C35]">
                    Book a Seat
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#687386]">
                    Travel individually or with a few people on a scheduled shared journey. Browse
                    upcoming departures, check remaining seats, and reserve only the seats you need.
                  </p>
                </div>
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#101C35]/10">
                  <span className="text-xs font-semibold text-[#18294A]">
                    {openDepartures.length} sample scheduled departures
                  </span>
                  <Link
                    to="/book/seats"
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#138A64] px-5 text-sm font-bold text-white hover:bg-[#0E6F50] transition-colors"
                  >
                    <span>Find Departures</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </article>

            {/* Right Stack: HIRE A PRIVATE VEHICLE + EXPLORE TOUR PACKAGES */}
            <div className="lg:col-span-6 grid grid-cols-1 gap-6">
              {/* Choice 2 — HIRE A PRIVATE VEHICLE */}
              <article className="rounded-2xl border border-[#101C35]/12 bg-[#101C35] text-white shadow-xl overflow-hidden grid grid-cols-1 sm:grid-cols-12">
                <div className="sm:col-span-5 relative min-w-0 overflow-hidden">
                  <ResponsiveImage
                    src="/images/fleet/innova-crysta-exterior-front.webp"
                    alt="Toyota Innova Crysta reserved exclusively for private hire"
                    aspectClassName="aspect-[16/10] sm:aspect-auto sm:h-full sm:min-h-[220px]"
                  />
                </div>
                <div className="sm:col-span-7 p-6 flex flex-col justify-between">
                  <div>
                    <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-[#D6AC60]">
                      Option 02 • Exclusive Charter
                    </span>
                    <h2 className="mt-1.5 font-editorial text-2xl text-white">
                      Hire a Private Vehicle
                    </h2>
                    <p className="mt-2 text-xs sm:text-sm leading-relaxed text-white/75">
                      Get an entire Innova Crysta or 17-Seater Traveller exclusively for your
                      family, friends, or corporate itinerary—with transparent operator quotations.
                    </p>
                  </div>
                  <div className="mt-5">
                    <Link
                      to="/book/private"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-white text-[#101C35] px-5 text-xs sm:text-sm font-bold hover:bg-[#E9F5EF] transition-colors"
                    >
                      <span>Request Private Quote</span>
                      <ArrowRight className="h-4 w-4 text-[#138A64]" />
                    </Link>
                  </div>
                </div>
              </article>

              {/* Choice 3 — EXPLORE TOUR PACKAGES */}
              <article className="rounded-2xl border border-[#101C35]/12 bg-white shadow-lg overflow-hidden grid grid-cols-1 sm:grid-cols-12">
                <div className="sm:col-span-5 relative min-w-0 overflow-hidden">
                  <ResponsiveImage
                    src="/images/destinations/goa-golden-coast.webp"
                    alt="South Goa palm coastline tour package destination"
                    aspectClassName="aspect-[16/10] sm:aspect-auto sm:h-full sm:min-h-[220px]"
                  />
                </div>
                <div className="sm:col-span-7 p-6 flex flex-col justify-between">
                  <div>
                    <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-[#138A64]">
                      Option 03 • Curated Routes
                    </span>
                    <h2 className="mt-1.5 font-editorial text-2xl text-[#101C35]">
                      Explore Tour Packages
                    </h2>
                    <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#687386]">
                      Discover pilgrimage, holiday, and coastal options—join a scheduled group
                      departure or request a private vehicle plan for your destination.
                    </p>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-2.5">
                    <Link
                      to="/packages"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#101C35] text-white px-5 text-xs sm:text-sm font-bold hover:bg-[#18294A] transition-colors"
                    >
                      <span>Explore Packages</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </div>
      </section>

      {/* 3. POPULAR DESTINATIONS */}
      <section className="py-14 sm:py-20 bg-white border-y border-[#101C35]/10">
        <div className="safe-container">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#138A64]">
                Popular Corridors
              </span>
              <h2 className="mt-2 font-editorial text-3xl sm:text-4xl text-[#101C35]">
                Four Iconic South &amp; Coastal Destinations.
              </h2>
            </div>
            <Link
              to="/packages"
              className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-[#138A64] hover:text-[#0E6F50]"
            >
              <span>View All Destination Details</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {DESTINATION_HIGHLIGHTS.map((dest) => (
              <Link
                key={dest.id}
                to={`/packages/${dest.packageId}?dest=${encodeURIComponent(dest.name)}`}
                className="group relative overflow-hidden rounded-2xl border border-[#101C35]/12 bg-[#101C35] text-white flex flex-col justify-end min-h-[280px]"
              >
                <div className="absolute inset-0">
                  <ResponsiveImage
                    src={dest.image}
                    alt={dest.imageAlt}
                    className="h-full w-full"
                    imgClassName="transition-transform duration-700 group-hover:scale-105 opacity-80"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A1224] via-[#0A1224]/35 to-transparent" />
                </div>
                <div className="relative p-5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#D6AC60]">
                    {dest.region}
                  </span>
                  <h3 className="mt-1 font-editorial text-2xl">{dest.name}</h3>
                  <p className="mt-1 text-xs text-white/80 line-clamp-2">{dest.tagline}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. FEATURED SCHEDULED DEPARTURES (DEMO INVENTORY) */}
      <section className="py-16 sm:py-24 bg-[#FAFAF7]">
        <div className="safe-container">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#138A64]">
                <Ticket className="h-3.5 w-3.5" />
                Illustrative Demo Departures
              </span>
              <h2 className="mt-2 font-editorial text-3xl sm:text-4xl text-[#101C35]">
                Upcoming Shared-Seat Departures.
              </h2>
              <p className="mt-2 text-sm text-[#687386]">
                Reserve individual seats on a scheduled coach. Seat counts below reflect live demo
                reservations and are clearly illustrative sample schedules.
              </p>
            </div>
            <Link
              to="/book/seats"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#101C35] px-5 text-xs sm:text-sm font-bold text-white hover:bg-[#18294A] self-start sm:self-auto"
            >
              <span>Browse All Departures</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {openDepartures.slice(0, 3).map((dep) => {
              const { reservedSeats, availableSeats } = getDepartureAvailability(dep.id);
              const veh = vehicleCategories.find((v) => v.id === dep.vehicleCategoryId);

              return (
                <article
                  key={dep.id}
                  className="rounded-2xl border border-[#101C35]/12 bg-white p-5 sm:p-6 flex flex-col justify-between shadow-xs"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono font-bold text-[#687386]">
                        {dep.code} • Sample Schedule
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          availableSeats === 0
                            ? 'bg-red-100 text-red-700'
                            : availableSeats <= 6
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-[#E9F5EF] text-[#0E6F50]'
                        }`}
                      >
                        {availableSeats === 0
                          ? 'Sold Out (Demo)'
                          : `${availableSeats} of ${dep.capacity} Seats Left`}
                      </span>
                    </div>

                    <h3 className="mt-3 font-editorial text-2xl text-[#101C35]">
                      {dep.origin} → {dep.destination}
                    </h3>

                    <div className="mt-3 space-y-1.5 text-xs text-[#687386]">
                      <p className="flex items-center gap-2 text-[#101C35] font-semibold">
                        <Calendar className="h-3.5 w-3.5 text-[#138A64]" />
                        {formatDisplayDate(dep.departureDate)} •{' '}
                        <Clock className="h-3.5 w-3.5 text-[#138A64] ml-1" />
                        {formatDisplayTime(dep.departureTime)}
                      </p>
                      <p className="flex items-center gap-2">
                        <CarFront className="h-3.5 w-3.5 text-[#687386]" />
                        {veh?.name || '17-Seater Traveller'} ({reservedSeats} reserved)
                      </p>
                      <p className="flex items-start gap-2">
                        <MapPin className="h-3.5 w-3.5 text-[#D6AC60] shrink-0 mt-0.5" />
                        <span>{dep.pickupPoint}</span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#101C35]/10 flex items-center justify-between gap-3">
                    <div>
                      <span className="block text-[10px] font-bold uppercase text-[#687386]">
                        Fare / Seat (Demo)
                      </span>
                      <span className="text-xl font-extrabold text-[#138A64]">
                        {formatINR(dep.farePerSeat)}
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={availableSeats === 0}
                      onClick={() =>
                        handleBookDepartureSeats(dep.id, dep.origin, dep.destination)
                      }
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#138A64] px-4 text-xs font-bold text-white hover:bg-[#0E6F50] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <span>{availableSeats === 0 ? 'Full' : 'Select Seats'}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. PRIVATE VEHICLE SHOWCASE */}
      <section className="py-16 sm:py-24 bg-white border-y border-[#101C35]/10">
        <div className="safe-container">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#138A64]">
                Exclusive Vehicle Hire
              </span>
              <h2 className="mt-2 font-editorial text-3xl sm:text-4xl lg:text-5xl text-[#101C35]">
                Hire the Entire Vehicle for Your Group.
              </h2>
              <p className="mt-2 text-sm text-[#687386]">
                Whether travelling as a couple, family of six, or group of seventeen, book the full
                cabin with a tailored route quotation—never confused with shared seats.
              </p>
            </div>
            <Link
              to="/fleet"
              className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-[#138A64] hover:text-[#0E6F50]"
            >
              <span>Compare Fleet Specifications</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 space-y-10">
            {vehicleCategories.map((veh, index) => {
              const activeImgIdx = activeFleetGallery[veh.id] ?? 0;
              const currentImg = veh.gallery[activeImgIdx] || veh.gallery[0];
              const isReversed = index % 2 === 1;

              return (
                <article
                  key={veh.id}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-0 rounded-2xl border border-[#101C35]/12 bg-[#FAFAF7] overflow-hidden"
                >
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
                    <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="hidden sm:inline-block rounded-lg bg-[#101C35]/85 backdrop-blur-xs px-3 py-1.5 text-xs font-medium text-white">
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

                  <div
                    className={`lg:col-span-5 min-w-0 p-6 sm:p-8 flex flex-col justify-between bg-[#FAFAF7] relative z-10 ${
                      isReversed ? 'lg:order-1' : ''
                    }`}
                  >
                    <div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E9F5EF] px-3 py-1 text-xs font-bold text-[#0E6F50]">
                        Exclusive Private Hire Option
                      </span>

                      <h3 className="mt-4 font-editorial text-2xl sm:text-3xl text-[#101C35]">
                        {veh.name}
                      </h3>
                      <p className="mt-1.5 text-xs font-semibold text-[#138A64]">
                        {veh.groupSuitability}
                      </p>

                      <p className="mt-3 text-sm leading-relaxed text-[#687386]">
                        {veh.description}
                      </p>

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

                      <p className="mt-4 text-[11px] text-[#687386]">
                        Pricing is prepared per itinerary & trip duration rather than a flat
                        distance multiplier.
                      </p>
                    </div>

                    <div className="mt-7 flex flex-col sm:flex-row gap-3">
                      <button
                        type="button"
                        onClick={() => handleRequestPrivateVehicle(veh.id)}
                        className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#138A64] px-5 text-sm font-bold text-white hover:bg-[#0E6F50] transition-colors cursor-pointer"
                      >
                        <span>Request Trip Quote</span>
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

      {/* 6. POPULAR PACKAGES */}
      <section className="py-16 sm:py-24 bg-[#FAFAF7]">
        <div className="safe-container">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#138A64]">
                Package Options
              </span>
              <h2 className="mt-2 font-editorial text-3xl sm:text-4xl lg:text-5xl text-[#101C35]">
                Pilgrimage &amp; Getaway Package Choices.
              </h2>
              <p className="mt-2 text-sm text-[#687386]">
                Displayed amounts are starting references from supplied materials; select each
                destination individually and choose shared departure or private hire.
              </p>
            </div>
            <Link
              to="/packages"
              className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-[#138A64] hover:text-[#0E6F50]"
            >
              <span>All Tour Packages</span>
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
                    alt={`${pkg.title} destination photography`}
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
                        {pkg.pricingBasis}
                      </span>
                      <span className="text-xl font-extrabold text-[#E9F5EF]">
                        {formatINR(pkg.configuredAmount)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex-1 p-6 sm:p-7 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {pkg.destinations.map((dest) => (
                        <Link
                          key={dest}
                          to={`/packages/${pkg.id}?dest=${encodeURIComponent(dest)}`}
                          className="inline-flex items-center gap-1 rounded-full bg-[#FAFAF7] border border-[#101C35]/12 px-3 py-1 text-xs font-semibold text-[#18294A] hover:border-[#138A64]"
                        >
                          <MapPin className="h-3 w-3 text-[#138A64]" />
                          {dest}
                        </Link>
                      ))}
                    </div>
                    <p className="text-sm leading-relaxed text-[#687386]">{pkg.shortOverview}</p>
                    <p className="mt-3 text-xs text-[#687386]/90 italic">{pkg.priceBasisNote}</p>
                  </div>

                  <div className="mt-6 flex flex-col sm:flex-row gap-3">
                    <Link
                      to={`/packages/${pkg.id}`}
                      className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#101C35] px-5 text-sm font-bold text-white hover:bg-[#18294A]"
                    >
                      <span>Explore Destinations</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      to={`/book/package?package=${pkg.id}`}
                      className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl border border-[#138A64] bg-[#E9F5EF] px-5 text-sm font-bold text-[#0E6F50] hover:bg-[#138A64] hover:text-white transition-colors"
                    >
                      <span>Select Booking Mode</span>
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 7. HOW BOOKING WORKS */}
      <section className="py-16 sm:py-24 bg-white border-t border-[#101C35]/10">
        <div className="safe-container">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#138A64]">
              Mode-Aware Booking Process
            </span>
            <h2 className="mt-2 font-editorial text-3xl sm:text-4xl text-[#101C35]">
              Clear Steps Tailored to How You Travel.
            </h2>
          </div>

          <div className="steps-grid mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: '01',
                icon: Compass,
                title: 'Pick Your Travel Mode',
                detail: 'Choose Shared Seats, Private Vehicle Hire, or a Tour Package option.',
              },
              {
                step: '02',
                icon: ClipboardList,
                title: 'Match Departure or Itinerary',
                detail: 'Select available scheduled seats or share your custom route, dates & stops.',
              },
              {
                step: '03',
                icon: Receipt,
                title: 'Clear Fare or Itemized Quote',
                detail: 'Pay per seat on scheduled departures, or review operator line items for private trips.',
              },
              {
                step: '04',
                icon: CheckCircle2,
                title: 'Digital Confirmation & Dispatch',
                detail: 'Access PDFs instantly while operators manage seat inventory and physical vehicles.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="step-reveal rounded-2xl border border-[#101C35]/10 bg-[#FAFAF7] p-6"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#101C35] text-white">
                      <Icon className="h-5 w-5 text-[#D6AC60]" />
                    </div>
                    <span className="font-editorial text-2xl text-[#101C35]/25">{item.step}</span>
                  </div>
                  <h3 className="mt-5 text-base font-bold text-[#101C35]">{item.title}</h3>
                  <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#687386]">
                    {item.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. WHY CHOOSE THIS SERVICE (#about) */}
      <section id="about" className="py-16 sm:py-24 bg-[#FAFAF7] border-t border-[#101C35]/10">
        <div className="safe-container grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <div className="relative">
              <ResponsiveImage
                src="/images/hero/indian-roadtrip-experience.webp"
                alt="Aerial view of a scenic multi-lane Indian highway corridor"
                aspectClassName="aspect-[4/3] rounded-2xl shadow-lg"
              />
              <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-5 sm:right-5 rounded-xl border border-[#101C35]/10 bg-[#101C35] px-5 py-4 text-white shadow-xl max-w-xs">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#D6AC60]">
                  Built for Real Operations
                </p>
                <p className="mt-1 text-sm font-semibold">
                  Seat sharing, exclusive charters, and package enquiries managed in one system.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 lg:pl-6">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#138A64]">
              Why Travel With Us
            </span>
            <h2 className="mt-2 font-editorial text-3xl sm:text-4xl text-[#101C35]">
              Every Journey Deserves a Better Ride.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#687386]">
              From individual seats on a scheduled coach to custom multi-day itineraries in an
              Innova Crysta, clarity around inclusions, availability, and dispatch makes every trip
              smoother.
            </p>

            <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                {
                  icon: Ticket,
                  title: 'Seat-Level Flexibility',
                  desc: 'Solo travellers never have to pay to charter an entire coach.',
                },
                {
                  icon: ShieldCheck,
                  title: 'Transparent Quote Rules',
                  desc: 'Fuel, tolls, parking, and driver allowances clearly separated—never guessed.',
                },
                {
                  icon: CarFront,
                  title: 'Dedicated Vehicles',
                  desc: 'Air-conditioned 7-seater MPVs and 17-seater pushback coaches.',
                },
                {
                  icon: Headset,
                  title: 'Direct Support Desk',
                  desc: 'Immediate WhatsApp enquiry handoff alongside browser booking summaries.',
                },
              ].map((feat) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.title}
                    className="rounded-xl border border-[#101C35]/10 bg-white p-4"
                  >
                    <h3 className="text-sm font-bold text-[#101C35] flex items-center gap-2">
                      <Icon className="h-4 w-4 text-[#138A64]" />
                      {feat.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#687386]">{feat.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 9. DIGITAL BOOKING & DOCUMENT EXPERIENCE */}
      <section className="py-16 sm:py-24 bg-white border-t border-[#101C35]/10">
        <div className="safe-container grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#138A64]">
              <Sparkles className="h-3.5 w-3.5" />
              Digital Documentation
            </span>
            <h2 className="mt-2 font-editorial text-3xl sm:text-4xl text-[#101C35]">
              Everything Organized. Before You Even Start.
            </h2>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#687386]">
              Explore browser-generated examples tailored to shared-seat reservations, itemized
              private quotations, and dispatch trip sheets.
            </p>

            <div className="mt-6 space-y-2.5">
              {[
                {
                  id: 'shared' as const,
                  icon: Ticket,
                  label: 'Shared-Seat Confirmation',
                  sub: 'Shows departure code, boarding hub & seat count',
                },
                {
                  id: 'quote' as const,
                  icon: FileText,
                  label: 'Itemized Private Trip Quotation',
                  sub: 'Shows line items, actuals & pending charges transparently',
                },
                {
                  id: 'itinerary' as const,
                  icon: Compass,
                  label: 'Journey Itinerary Document',
                  sub: 'Pickup window, planned halts & return schedule',
                },
                {
                  id: 'receipt' as const,
                  icon: Receipt,
                  label: 'Simulated Receipt Preview',
                  sub: 'Distinguishes simulated demo collection from pending balance',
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
                        ? 'border-[#138A64] bg-[#FAFAF7] shadow-xs'
                        : 'border-[#101C35]/10 bg-white hover:bg-[#FAFAF7]'
                    }`}
                  >
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                        active ? 'bg-[#138A64] text-white' : 'bg-[#E9F5EF] text-[#138A64]'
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
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[#101C35]/15 bg-[#FAFAF7] p-5 sm:p-8 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#101C35]/10 pb-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#138A64]">
                    Example Output (Browser Demo)
                  </span>
                  <h3 className="text-lg font-bold text-[#101C35] mt-0.5">
                    {automationTab === 'shared' && 'Shared-Seat Reservation — DEP-HT01'}
                    {automationTab === 'quote' && 'Private Trip Quotation — QT-26101'}
                    {automationTab === 'itinerary' && 'Custom Itinerary — Hyderabad → Tirupati'}
                    {automationTab === 'receipt' && 'Simulated Payment Receipt Preview'}
                  </h3>
                </div>
                <Link
                  to="/admin/documents"
                  className="text-xs font-bold text-[#138A64] hover:underline"
                >
                  Open WhatsApp Demo in Admin →
                </Link>
              </div>

              {automationTab === 'shared' && (
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                  <div className="rounded-xl bg-white p-4 border border-[#101C35]/10">
                    <span className="text-xs text-[#687386] block">Departure</span>
                    <span className="font-bold text-[#101C35]">Hyderabad → Tirupati</span>
                  </div>
                  <div className="rounded-xl bg-white p-4 border border-[#101C35]/10">
                    <span className="text-xs text-[#687386] block">Reserved Seats</span>
                    <span className="font-bold text-[#138A64]">2 of 17 Coach Seats</span>
                  </div>
                  <div className="rounded-xl bg-white p-4 border border-[#101C35]/10">
                    <span className="text-xs text-[#687386] block">Seat Total (2 × ₹2,450)</span>
                    <span className="font-bold text-[#101C35]">₹4,900 (Demo)</span>
                  </div>
                </div>
              )}

              {automationTab === 'quote' && (
                <div className="mt-5 divide-y divide-[#101C35]/10 rounded-xl border border-[#101C35]/10 bg-white text-xs sm:text-sm">
                  <div className="flex justify-between p-3.5">
                    <span className="text-[#101C35] font-medium">Vehicle Hire (Innova Crysta)</span>
                    <span className="font-bold text-[#101C35]">₹28,500 (Separately Charged)</span>
                  </div>
                  <div className="flex justify-between p-3.5">
                    <span className="text-[#687386]">Fuel Inclusion</span>
                    <span className="font-semibold text-[#138A64]">Included</span>
                  </div>
                  <div className="flex justify-between p-3.5">
                    <span className="text-[#687386]">Tolls &amp; Parking</span>
                    <span className="font-semibold text-[#101C35]">Payable at Actuals</span>
                  </div>
                  <div className="flex justify-between p-3.5 bg-amber-50/70">
                    <span className="text-amber-900 font-medium">State Permits &amp; Driver Bata</span>
                    <span className="font-bold text-amber-800">To Be Confirmed (Provisional)</span>
                  </div>
                </div>
              )}

              {automationTab === 'itinerary' && (
                <div className="mt-5 space-y-2.5 text-sm">
                  {[
                    'Pickup coordination at Hyderabad with guest landmark confirmation',
                    'Planned highway halt along NH44 Kurnool corridor',
                    'Tirupati drop & return window coordinated prior to vehicle dispatch',
                  ].map((line, i) => (
                    <div
                      key={line}
                      className="flex items-center gap-3 rounded-xl bg-white p-3.5 border border-[#101C35]/10"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#101C35] text-[11px] font-bold text-white">
                        {i + 1}
                      </span>
                      <span className="font-medium text-[#101C35]">{line}</span>
                    </div>
                  ))}
                </div>
              )}

              {automationTab === 'receipt' && (
                <div className="mt-5 divide-y divide-[#101C35]/10 rounded-xl border border-[#101C35]/10 bg-white text-sm">
                  <div className="flex justify-between p-3.5">
                    <span className="text-[#687386]">Quote / Booking Value</span>
                    <span className="font-bold text-[#101C35]">₹28,500 (Provisional)</span>
                  </div>
                  <div className="flex justify-between p-3.5 bg-[#E9F5EF]/60">
                    <span className="text-[#0E6F50] font-semibold">Amount Collected (Demo)</span>
                    <span className="font-bold text-[#0E6F50]">₹5,000</span>
                  </div>
                  <div className="flex justify-between p-3.5">
                    <span className="text-[#687386]">Transaction Mode</span>
                    <span className="font-semibold text-[#101C35]">Non-payable Simulation</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 10. QR SCAN-TO-BOOK & ENQUIRY SECTION */}
      <section className="py-16 sm:py-20 bg-[#FAFAF7] border-t border-[#101C35]/10">
        <div className="safe-container">
          <div className="rounded-3xl border border-[#101C35]/12 bg-white p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#E9F5EF] px-3 py-1 text-xs font-bold text-[#0E6F50]">
                <QrCode className="h-3.5 w-3.5" />
                Mobile Instant Access
              </span>
              <h2 className="font-editorial text-3xl sm:text-4xl text-[#101C35]">
                Scan to Open Booking Options on Any Phone.
              </h2>
              <p className="text-sm sm:text-base text-[#687386] leading-relaxed max-w-xl">
                Built for WhatsApp sharing and quick phone access. Scan this functional website QR
                code to jump directly to the shared-seat, private hire, or package booking page.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <div className="rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] px-3.5 py-2.5 text-xs font-mono text-[#18294A] break-all">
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
                  <span>WhatsApp Enquiry</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col items-center">
              <div className="rounded-2xl border border-[#101C35]/15 bg-[#FAFAF7] p-5 shadow-md text-center">
                {qrUrl ? (
                  <img
                    src={qrUrl}
                    alt={`QR code linking to ${bookingTargetUrl}`}
                    width={200}
                    height={200}
                    className="h-44 w-44 sm:h-48 sm:w-48 mx-auto rounded-lg"
                  />
                ) : (
                  <div className="h-44 w-44 flex items-center justify-center text-xs text-[#687386]">
                    Generating QR...
                  </div>
                )}
                <p className="mt-3 text-xs font-bold uppercase tracking-wider text-[#101C35]">
                  {BUSINESS_CONFIG.brand.name}
                </p>
                <p className="text-[11px] text-[#687386]">Scan to Book Seats or Private Hire</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
