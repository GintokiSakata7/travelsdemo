import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Luggage,
  MessageCircle,
  Users,
  Wind,
} from 'lucide-react';
import { BUSINESS_CONFIG } from '../../config/business';
import { useAppState } from '../../context/AppContext';
import { buildWhatsAppUrl } from '../../utils/formatters';
import { ResponsiveImage } from '../../components/common/ResponsiveImage';

export const VehicleDetailPage: React.FC = () => {
  const { vehicleId } = useParams<{ vehicleId: string }>();
  const { vehicleCategories, getCategoryAvailabilityStats, updateBookingDraft } = useAppState();
  const navigate = useNavigate();

  const vehicle = vehicleCategories.find((v) => v.id === vehicleId);
  const [selectedIndex, setSelectedIndex] = useState(0);

  if (!vehicle) {
    return (
      <div className="safe-container py-20 text-center">
        <h1 className="font-editorial text-3xl text-[#101C35]">Vehicle Category Not Found</h1>
        <p className="mt-2 text-sm text-[#687386]">
          Please explore our available Toyota Innova Crysta and 17-Seater Traveller options.
        </p>
        <Link
          to="/fleet"
          className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#138A64] px-5 text-sm font-bold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Fleet</span>
        </Link>
      </div>
    );
  }

  const stats = getCategoryAvailabilityStats(vehicle.id);
  const currentImg = vehicle.gallery[selectedIndex] || vehicle.gallery[0];

  const handleBookVehicle = () => {
    updateBookingDraft({
      vehicleCategoryId: vehicle.id,
      useIllustrativeQuote: false,
    });
    navigate('/book');
  };

  const whatsappHref = buildWhatsAppUrl(
    BUSINESS_CONFIG.contact.whatsappNumber,
    `Hello ${BUSINESS_CONFIG.brand.name}, I would like to enquire about booking the ${vehicle.name} (₹${vehicle.ratePerKm}/km).`
  );

  return (
    <div className="bg-[#FAFAF7] pb-28 lg:pb-20">
      <div className="safe-container pt-6 sm:pt-10">
        <Link
          to="/fleet"
          className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[#687386] hover:text-[#101C35]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Fleet</span>
        </Link>

        <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Interactive Gallery */}
          <div className="lg:col-span-7 space-y-3">
            <div className="relative rounded-2xl overflow-hidden border border-[#101C35]/12 bg-white shadow-sm">
              <ResponsiveImage
                src={currentImg.src}
                alt={currentImg.alt}
                objectPosition={currentImg.objectPosition}
                aspectClassName="aspect-[16/10]"
                priority
              />
              <div className="bg-[#101C35] px-4 py-2.5 text-xs font-medium text-white/90">
                {currentImg.caption}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {vehicle.gallery.map((img, idx) => (
                <button
                  key={img.src}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  className={`overflow-hidden rounded-xl border-2 transition-all cursor-pointer ${
                    selectedIndex === idx
                      ? 'border-[#138A64] ring-2 ring-[#138A64]/20'
                      : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <ResponsiveImage src={img.src} alt={img.alt} aspectClassName="aspect-[16/10]" />
                </button>
              ))}
            </div>
          </div>

          {/* Vehicle Details & Booking CTA */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[#101C35]/12 bg-white p-6 sm:p-8 shadow-xs">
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
                  ? `${stats.available} Unit${stats.available > 1 ? 's' : ''} Available in Demo Fleet`
                  : 'All Units Currently Scheduled — Enquire'}
              </span>

              <h1 className="mt-4 font-editorial text-3xl sm:text-4xl text-[#101C35]">
                {vehicle.name}
              </h1>
              <p className="mt-2 text-sm text-[#687386]">{vehicle.tagline}</p>

              <div className="mt-6 flex items-baseline justify-between rounded-xl bg-[#FAFAF7] border border-[#101C35]/10 px-4 py-3.5">
                <span className="text-xs font-bold uppercase tracking-wider text-[#687386]">
                  Configured Base Rate
                </span>
                <span className="text-2xl font-extrabold text-[#138A64]">
                  ₹{vehicle.ratePerKm}
                  <span className="text-xs font-semibold text-[#687386]">/km</span>
                </span>
              </div>

              <div className="mt-5 space-y-3 text-sm">
                <div className="flex items-start gap-3">
                  <Users className="h-4.5 w-4.5 text-[#138A64] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-[#101C35]">{vehicle.seats} Seats</p>
                    <p className="text-xs text-[#687386]">{vehicle.seatStyle}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Wind className="h-4.5 w-4.5 text-[#138A64] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-[#101C35]">Air Conditioned Cabin</p>
                    <p className="text-xs text-[#687386]">
                      Climate control suited for long highway and coastal drives
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Luggage className="h-4.5 w-4.5 text-[#138A64] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-[#101C35]">Luggage Readiness</p>
                    <p className="text-xs text-[#687386]">{vehicle.luggageNote}</p>
                  </div>
                </div>
              </div>

              <div className="mt-6 border-t border-[#101C35]/10 pt-5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#687386]">
                  Highlights & Amenities
                </h2>
                <ul className="mt-3 space-y-2 text-xs text-[#18294A]">
                  {vehicle.amenities.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#138A64] shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 hidden lg:flex flex-col gap-3">
                <button
                  type="button"
                  onClick={handleBookVehicle}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#138A64] px-6 text-sm font-bold text-white hover:bg-[#0E6F50] transition-colors cursor-pointer"
                >
                  <span>Book {vehicle.shortName} Now</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] text-sm font-semibold text-[#101C35] hover:bg-[#E9F5EF]"
                >
                  <MessageCircle className="h-4 w-4 text-[#138A64]" />
                  <span>Enquire via WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom Booking Action */}
      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#101C35]/15 bg-white/95 backdrop-blur-md px-4 py-3 flex items-center justify-between gap-3 lg:hidden">
        <div>
          <span className="block text-[11px] font-medium text-[#687386]">{vehicle.shortName}</span>
          <span className="text-base font-extrabold text-[#101C35]">
            ₹{vehicle.ratePerKm}/km
          </span>
        </div>
        <button
          type="button"
          onClick={handleBookVehicle}
          className="inline-flex min-h-[46px] flex-1 max-w-[230px] items-center justify-center gap-2 rounded-xl bg-[#138A64] px-5 text-sm font-bold text-white"
        >
          <span>Book Now</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
