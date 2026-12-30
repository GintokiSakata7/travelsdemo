import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Info, MapPin, MessageCircle } from 'lucide-react';
import { BUSINESS_CONFIG } from '../../config/business';
import { useAppState } from '../../context/AppContext';
import { getTourPackage } from '../../data/packages';
import { buildWhatsAppUrl, formatINR } from '../../utils/formatters';
import { ResponsiveImage } from '../../components/common/ResponsiveImage';

export const PackageDetailPage: React.FC = () => {
  const { packageId } = useParams<{ packageId: string }>();
  const pkg = getTourPackage(packageId);
  const { updateBookingDraft } = useAppState();
  const navigate = useNavigate();

  const [selectedGalleryIdx, setSelectedGalleryIdx] = useState(0);
  const [preferredDest, setPreferredDest] = useState(pkg?.destinations[0] || 'Tirupati');

  if (!pkg) {
    return (
      <div className="safe-container py-20 text-center">
        <h1 className="font-editorial text-3xl text-[#101C35]">Package Not Found</h1>
        <p className="mt-2 text-sm text-[#687386]">
          Please browse our Tirupati / Sabarimala and Goa / Araku tour packages.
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

  const handleProceedToBooking = () => {
    updateBookingDraft({
      packageId: pkg.id,
      destination: preferredDest,
      vehicleCategoryId: pkg.recommendedVehicleId,
      journeyType: 'Round Trip',
      useIllustrativeQuote: false,
    });
    navigate('/book');
  };

  const whatsappHref = buildWhatsAppUrl(
    BUSINESS_CONFIG.contact.whatsappNumber,
    `Hello ${BUSINESS_CONFIG.brand.name}, I would like complete details and pricing confirmation for the ${pkg.title} package (destination focus: ${preferredDest}).`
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
          {/* Destination Gallery */}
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

          {/* Package Overview & Enquiry */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[#101C35]/12 bg-white p-6 sm:p-8 shadow-xs space-y-5">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#138A64]">
                  {pkg.subtitle}
                </span>
                <h1 className="mt-2 font-editorial text-3xl sm:text-4xl text-[#101C35]">
                  {pkg.title}
                </h1>
              </div>

              <div className="rounded-xl bg-[#E9F5EF] border border-[#138A64]/20 p-4 flex items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-semibold text-[#0E6F50] block">
                    Indicative Starting Price
                  </span>
                  <span className="text-[11px] text-[#0E6F50]/80">
                    Subject to route & vehicle confirmation
                  </span>
                </div>
                <span className="text-3xl font-extrabold text-[#101C35]">
                  {formatINR(pkg.startingPrice)}
                </span>
              </div>

              <p className="text-sm leading-relaxed text-[#687386]">{pkg.editorialOverview}</p>

              {/* Destination Focus Picker */}
              <div>
                <span className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-2">
                  Select Destination Focus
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
                  onClick={handleProceedToBooking}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#138A64] px-6 text-sm font-bold text-white hover:bg-[#0E6F50] cursor-pointer"
                >
                  <span>Book / Estimate Trip to {preferredDest}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] text-sm font-bold text-[#101C35] hover:bg-[#E9F5EF]"
                >
                  <MessageCircle className="h-4 w-4 text-[#138A64]" />
                  <span>Contact Us for Package Details</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom Action */}
      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#101C35]/15 bg-white/95 backdrop-blur-md px-4 py-3 flex items-center justify-between gap-3 lg:hidden">
        <div>
          <span className="block text-[11px] font-medium text-[#687386]">Indicative from</span>
          <span className="text-base font-extrabold text-[#101C35]">
            {formatINR(pkg.startingPrice)}
          </span>
        </div>
        <button
          type="button"
          onClick={handleProceedToBooking}
          className="inline-flex min-h-[46px] flex-1 max-w-[230px] items-center justify-center gap-2 rounded-xl bg-[#138A64] px-5 text-sm font-bold text-white"
        >
          <span>Enquire / Book</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
