import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Compass, MapPin, MessageCircle, Ticket, CarFront } from 'lucide-react';
import { BUSINESS_CONFIG } from '../../config/business';
import { useAppState } from '../../hooks/useAppState';
import { DESTINATION_HIGHLIGHTS, TOUR_PACKAGES } from '../../data/packages';
import { buildWhatsAppUrl, formatINR } from '../../utils/formatters';
import { ResponsiveImage } from '../../components/common/ResponsiveImage';

export const PackagesPage: React.FC = () => {
  const { departures, updatePackageDraft } = useAppState();
  const navigate = useNavigate();

  const handleOpenPackageBooking = (
    pkgId: 'tirupati-sabarimala' | 'goa-araku',
    dest: string,
    mode: 'shared-departure' | 'private-hire'
  ) => {
    const matchingDep = departures.find(
      (d) =>
        d.status !== 'Cancelled (Demo)' &&
        d.status !== 'Departed (Demo)' &&
        (d.packageId === pkgId || d.destination.toLowerCase().includes(dest.toLowerCase().split(' ')[0]))
    );
    updatePackageDraft({
      packageId: pkgId,
      destination: dest,
      bookingMode: mode,
      departureId: matchingDep?.id || '',
      vehicleCategoryId: dest === 'Goa' ? 'traveller-17' : 'innova-crysta',
    });
    navigate(`/book/package?package=${pkgId}&dest=${encodeURIComponent(dest)}&mode=${mode}`);
  };

  return (
    <div className="bg-[#FAFAF7] pb-20">
      <section className="bg-[#101C35] text-white py-14 sm:py-20">
        <div className="safe-container">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#D6AC60]">
            <Compass className="h-3.5 w-3.5" />
            Pilgrimage &amp; Destination Packages
          </span>
          <h1 className="mt-2 font-editorial text-4xl sm:text-5xl lg:text-6xl leading-tight max-w-3xl">
            Sacred Hills, Coastal Bays &amp; Misty Valleys.
          </h1>
          <p className="mt-4 max-w-2xl text-sm sm:text-base text-white/80 leading-relaxed">
            Explore our two package categories covering Tirupati, Sabarimala, Goa, and Araku Valley.
            Each destination is selectable individually, and you can choose to join a scheduled
            group departure or hire a private vehicle exclusively.
          </p>
        </div>
      </section>

      {/* Two Package Groupings */}
      <section className="safe-container mt-10 sm:mt-14 space-y-10">
        {TOUR_PACKAGES.map((pkg, idx) => {
          const whatsappHref = buildWhatsAppUrl(
            BUSINESS_CONFIG.contact.whatsappNumber,
            `Hello ${BUSINESS_CONFIG.brand.name}, please share confirmed pricing basis and schedule details for ${pkg.title} (listed at starting reference ${formatINR(pkg.configuredAmount)}).`
          );

          return (
            <article
              key={pkg.id}
              className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl border border-[#101C35]/12 bg-white overflow-hidden shadow-xs"
            >
              <div
                className={`lg:col-span-6 relative min-w-0 overflow-hidden ${
                  idx === 1 ? 'lg:order-2' : ''
                }`}
              >
                <ResponsiveImage
                  src={pkg.heroImage}
                  alt={pkg.title}
                  aspectClassName="aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[420px]"
                />
                <div className="absolute top-4 left-4 rounded-lg bg-[#101C35]/90 backdrop-blur-xs px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[#D6AC60]">
                  Package {idx === 0 ? 'A' : 'B'}
                </div>
              </div>

              <div
                className={`lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between ${
                  idx === 1 ? 'lg:order-1' : ''
                }`}
              >
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#138A64]">
                    {pkg.subtitle}
                  </span>
                  <div className="mt-2 flex flex-wrap items-baseline justify-between gap-3">
                    <h2 className="font-editorial text-3xl sm:text-4xl text-[#101C35]">
                      {pkg.title}
                    </h2>
                    <div className="text-left sm:text-right">
                      <span className="block text-[11px] font-semibold text-[#687386]">
                        {pkg.pricingBasis} (Unconfirmed Basis)
                      </span>
                      <span className="text-3xl font-extrabold text-[#138A64]">
                        {formatINR(pkg.configuredAmount)}
                      </span>
                    </div>
                  </div>

                  <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#687386]">
                    {pkg.editorialOverview}
                  </p>

                  {/* Select Individual Destination */}
                  <div className="mt-4">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#687386] block mb-2">
                      Select Individual Destination:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {pkg.destinations.map((dest) => (
                        <Link
                          key={dest}
                          to={`/packages/${pkg.id}?dest=${encodeURIComponent(dest)}`}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#101C35]/15 bg-[#FAFAF7] px-3.5 text-xs font-bold text-[#101C35] hover:border-[#138A64]"
                        >
                          <MapPin className="h-3.5 w-3.5 text-[#138A64]" />
                          <span>Explore {dest}</span>
                        </Link>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
                    <strong>Pricing Basis Notice:</strong> {pkg.disclaimer}
                  </div>
                </div>

                <div className="mt-7 flex flex-col sm:flex-row flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      handleOpenPackageBooking(pkg.id, pkg.destinations[0], 'shared-departure')
                    }
                    className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#138A64] px-4 text-xs sm:text-sm font-bold text-white hover:bg-[#0E6F50] cursor-pointer"
                  >
                    <Ticket className="h-4 w-4" />
                    <span>Join Group Seats</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleOpenPackageBooking(pkg.id, pkg.destinations[0], 'private-hire')
                    }
                    className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#101C35] px-4 text-xs sm:text-sm font-bold text-white hover:bg-[#18294A] cursor-pointer"
                  >
                    <CarFront className="h-4 w-4 text-[#D6AC60]" />
                    <span>Hire Private Vehicle</span>
                  </button>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#138A64]/35 bg-[#E9F5EF] px-4 text-xs sm:text-sm font-bold text-[#0E6F50] hover:bg-[#138A64] hover:text-white transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Enquire</span>
                  </a>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* Individual Destinations */}
      <section className="safe-container mt-16 sm:mt-24">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#138A64]">
            Individual Destination Highlights
          </span>
          <h2 className="mt-2 font-editorial text-3xl sm:text-4xl text-[#101C35]">
            Choose Your Specific Destination.
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {DESTINATION_HIGHLIGHTS.map((dest) => (
            <div
              key={dest.id}
              className="group rounded-2xl border border-[#101C35]/12 bg-white overflow-hidden flex flex-col"
            >
              <div className="relative">
                <ResponsiveImage
                  src={dest.image}
                  alt={dest.imageAlt}
                  aspectClassName="aspect-[16/10]"
                  imgClassName="transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute bottom-3 left-3 rounded-lg bg-[#101C35]/85 px-3 py-1.5 text-xs font-semibold text-white inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#D6AC60]" />
                  <span>{dest.region}</span>
                </div>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-editorial text-2xl text-[#101C35]">{dest.name}</h3>
                  <p className="mt-1 text-xs font-semibold text-[#138A64]">{dest.tagline}</p>
                  <p className="mt-3 text-sm leading-relaxed text-[#687386]">{dest.overview}</p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#101C35]/10 flex flex-wrap items-center justify-between gap-2">
                  <Link
                    to={`/packages/${dest.packageId}?dest=${encodeURIComponent(dest.name)}`}
                    className="text-xs font-bold text-[#101C35] hover:text-[#138A64] inline-flex items-center gap-1"
                  >
                    <span>Explore {dest.name}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleOpenPackageBooking(dest.packageId, dest.name, 'shared-departure')
                      }
                      className="inline-flex min-h-[38px] items-center rounded-lg bg-[#E9F5EF] px-3 text-xs font-bold text-[#0E6F50] hover:bg-[#138A64] hover:text-white transition-colors cursor-pointer"
                    >
                      Group Seats
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleOpenPackageBooking(dest.packageId, dest.name, 'private-hire')
                      }
                      className="inline-flex min-h-[38px] items-center rounded-lg bg-[#101C35] px-3 text-xs font-bold text-white hover:bg-[#18294A] transition-colors cursor-pointer"
                    >
                      Private Quote
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
