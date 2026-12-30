import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CarFront,
  CheckCircle2,
  Info,
  MapPin,
  MessageCircle,
  Ticket,
} from 'lucide-react';
import { BUSINESS_CONFIG } from '../../config/business';
import { useAppState } from '../../hooks/useAppState';
import { getTourPackage } from '../../data/packages';
import { buildWhatsAppUrl, formatDisplayDate, formatINR } from '../../utils/formatters';
import { ResponsiveImage } from '../../components/common/ResponsiveImage';
import type { PackageBookingMode } from '../../types';

export const PackageDetailPage: React.FC = () => {
  const { packageId } = useParams<{ packageId: string }>();
  const [searchParams] = useSearchParams();
  const initialDest = searchParams.get('dest');

  const pkg = getTourPackage(packageId);
  const { departures, getDepartureAvailability, updatePackageDraft } = useAppState();
  const navigate = useNavigate();

  const [selectedGalleryIdx, setSelectedGalleryIdx] = useState(0);
  const [preferredDest, setPreferredDest] = useState<string>(
    initialDest && pkg?.destinations.includes(initialDest)
      ? initialDest
      : pkg?.destinations[0] || 'Tirupati'
  );
  const [bookingMode, setBookingMode] = useState<PackageBookingMode>('shared-departure');

  const matchingDepartures = useMemo(() => {
    if (!pkg) return [];
    const destKey = preferredDest.toLowerCase().split(' ')[0];
    return departures.filter(
      (d) =>
        d.status !== 'Cancelled (Demo)' &&
        d.status !== 'Departed (Demo)' &&
        (d.destination.toLowerCase().includes(destKey) || d.packageId === pkg.id)
    );
  }, [departures, pkg, preferredDest]);

  if (!pkg) {
    return (
      <div className="safe-container py-20 text-center">
        <h1 className="font-editorial text-3xl text-[#101C35]">Package Not Found</h1>
        <p className="mt-2 text-sm text-[#687386]">
          Please browse our Tirupati / Sabarimala and Goa / Araku destination packages.
        </p>
        <Link
          to="/packages"
          className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#138A64] px-5 text-sm font-bold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>View All Packages</span>
        </Link>
      </div>
    );
  }

  const currentPhoto = pkg.gallery[selectedGalleryIdx] || pkg.gallery[0];

  const handleContinueBooking = (modeOverride?: PackageBookingMode) => {
    const mode = modeOverride || bookingMode;
    const firstDep = matchingDepartures[0];
    updatePackageDraft({
      packageId: pkg.id,
      destination: preferredDest,
      bookingMode: mode,
      departureId: mode === 'shared-departure' && firstDep ? firstDep.id : '',
      vehicleCategoryId: pkg.recommendedVehicleId,
    });
    navigate(
      `/book/package?package=${pkg.id}&dest=${encodeURIComponent(preferredDest)}&mode=${mode}`
    );
  };

  const whatsappHref = buildWhatsAppUrl(
    BUSINESS_CONFIG.contact.whatsappNumber,
    `Hello ${BUSINESS_CONFIG.brand.name}, I would like confirmed itinerary, inclusions, and pricing basis details for ${preferredDest} (${pkg.title}).`
  );

  return (
    <div className="bg-[#FAFAF7] pb-28 lg:pb-20">
      <div className="safe-container pt-6 sm:pt-10">
        <Link
          to="/packages"
          className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[#687386] hover:text-[#101C35]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Tour Packages</span>
        </Link>

        <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-3">
            <div className="overflow-hidden rounded-2xl border border-[#101C35]/12 bg-white shadow-sm">
              <ResponsiveImage
                src={currentPhoto.src}
                alt={currentPhoto.alt}
                aspectClassName="aspect-[16/10]"
                priority
              />
              <div className="bg-[#101C35] px-4 py-3 text-xs font-medium text-white">
                {currentPhoto.caption}
              </div>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
              {pkg.gallery.map((photo, idx) => (
                <button
                  key={photo.src}
                  type="button"
                  onClick={() => setSelectedGalleryIdx(idx)}
                  className={`overflow-hidden rounded-xl border-2 cursor-pointer transition-all ${
                    selectedGalleryIdx === idx
                      ? 'border-[#138A64]'
                      : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <ResponsiveImage
                    src={photo.src}
                    alt={photo.alt}
                    aspectClassName="aspect-[16/10]"
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[#101C35]/12 bg-white p-6 sm:p-8 shadow-xs space-y-5">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#138A64]">
                  {pkg.subtitle}
                </span>
                <h1 className="mt-2 font-editorial text-3xl sm:text-4xl text-[#101C35]">
                  {preferredDest}
                </h1>
                <p className="text-xs text-[#687386] mt-0.5">Part of {pkg.title} category</p>
              </div>

              <div className="rounded-xl bg-[#E9F5EF] border border-[#138A64]/20 p-4 flex items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-semibold text-[#0E6F50] block">
                    {pkg.pricingBasis}
                  </span>
                  <span className="text-[11px] text-[#0E6F50]/85">
                    Per-person vs vehicle basis confirmed on enquiry
                  </span>
                </div>
                <span className="text-3xl font-extrabold text-[#101C35]">
                  {formatINR(pkg.configuredAmount)}
                </span>
              </div>

              <p className="text-sm leading-relaxed text-[#687386]">{pkg.editorialOverview}</p>

              {/* Destination Selector */}
              <div>
                <span className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-2">
                  Select Individual Destination
                </span>
                <div className="flex flex-wrap gap-2">
                  {pkg.destinations.map((dest) => (
                    <button
                      key={dest}
                      type="button"
                      onClick={() => setPreferredDest(dest)}
                      className={`min-h-[42px] inline-flex items-center gap-1.5 rounded-xl border px-4 text-xs font-bold cursor-pointer transition-colors ${
                        preferredDest === dest
                          ? 'border-[#138A64] bg-[#138A64] text-white'
                          : 'border-[#101C35]/15 bg-[#FAFAF7] text-[#101C35]'
                      }`}
                    >
                      <MapPin className="h-3.5 w-3.5" />
                      <span>{dest}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Booking Mode Selector */}
              <div>
                <span className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-2">
                  Choose Booking Mode for {preferredDest}
                </span>
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => setBookingMode('shared-departure')}
                    className={`w-full rounded-xl border p-3.5 text-left flex items-start gap-3 cursor-pointer ${
                      bookingMode === 'shared-departure'
                        ? 'border-[#138A64] bg-[#E9F5EF]/60'
                        : 'border-[#101C35]/12 bg-[#FAFAF7]'
                    }`}
                  >
                    <Ticket className="h-4.5 w-4.5 text-[#138A64] shrink-0 mt-0.5" />
                    <div className="text-xs">
                      <p className="font-bold text-[#101C35]">
                        Join a Scheduled Group Departure (Book Seats)
                      </p>
                      <p className="text-[#687386] mt-0.5">
                        {matchingDepartures.length > 0
                          ? `${matchingDepartures.length} sample scheduled departure(s) listed — next: ${formatDisplayDate(
                              matchingDepartures[0].departureDate
                            )} (${getDepartureAvailability(matchingDepartures[0].id).availableSeats} seats left)`
                          : 'No scheduled departures listed currently — request availability'}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setBookingMode('private-hire')}
                    className={`w-full rounded-xl border p-3.5 text-left flex items-start gap-3 cursor-pointer ${
                      bookingMode === 'private-hire'
                        ? 'border-[#138A64] bg-[#E9F5EF]/60'
                        : 'border-[#101C35]/12 bg-[#FAFAF7]'
                    }`}
                  >
                    <CarFront className="h-4.5 w-4.5 text-[#101C35] shrink-0 mt-0.5" />
                    <div className="text-xs">
                      <p className="font-bold text-[#101C35]">
                        Hire a Private Vehicle Exclusively
                      </p>
                      <p className="text-[#687386] mt-0.5">
                        Request a custom Innova Crysta or 17-Seater Traveller quotation
                      </p>
                    </div>
                  </button>
                </div>
              </div>

              <ul className="space-y-2 text-xs text-[#18294A]">
                {pkg.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#138A64] shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>

              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 flex items-start gap-2">
                <Info className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
                <span>{pkg.disclaimer}</span>
              </div>

              <div className="hidden lg:flex flex-col gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => handleContinueBooking()}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#138A64] px-6 text-sm font-bold text-white hover:bg-[#0E6F50] cursor-pointer"
                >
                  <span>
                    {bookingMode === 'shared-departure'
                      ? `Reserve Group Seats for ${preferredDest}`
                      : `Request Private Package Quote (${preferredDest})`}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] text-sm font-bold text-[#101C35] hover:bg-[#E9F5EF]"
                >
                  <MessageCircle className="h-4 w-4 text-[#138A64]" />
                  <span>WhatsApp Package Enquiry</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom Action */}
      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#101C35]/15 bg-white/95 backdrop-blur-md px-4 py-3 flex items-center justify-between gap-3 lg:hidden">
        <div>
          <span className="block text-[11px] font-medium text-[#687386]">
            {preferredDest} • {pkg.pricingBasis}
          </span>
          <span className="text-base font-extrabold text-[#101C35]">
            {formatINR(pkg.configuredAmount)}
          </span>
        </div>
        <button
          type="button"
          onClick={() => handleContinueBooking()}
          className="inline-flex min-h-[46px] flex-1 max-w-[230px] items-center justify-center gap-2 rounded-xl bg-[#138A64] px-5 text-sm font-bold text-white"
        >
          <span>Continue</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
