import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Compass, MapPin, MessageCircle } from 'lucide-react';
import { BUSINESS_CONFIG } from '../../config/business';
import { useAppState } from '../../context/AppContext';
import { DESTINATION_HIGHLIGHTS, TOUR_PACKAGES } from '../../data/packages';
import { buildWhatsAppUrl, formatINR } from '../../utils/formatters';
import { ResponsiveImage } from '../../components/common/ResponsiveImage';

export const PackagesPage: React.FC = () => {
  const { updateBookingDraft } = useAppState();
  const navigate = useNavigate();

  const handleEnquireBook = (
    pkgId: 'tirupati-sabarimala' | 'goa-araku',
    dest: string,
    vehId: 'innova-crysta' | 'traveller-17'
  ) => {
    updateBookingDraft({
      packageId: pkgId,
      destination: dest,
      vehicleCategoryId: vehId,
      journeyType: 'Round Trip',
      useIllustrativeQuote: false,
    });
    navigate('/book');
  };

  return (
    <div className="bg-[#FAFAF7] pb-20">
      {/* Editorial Magazine Header */}
      <section className="bg-[#101C35] text-white py-14 sm:py-20">
        <div className="safe-container">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#D6AC60]">
            <Compass className="h-3.5 w-3.5" />
            Pilgrimage & Destination Escapes
          </span>
          <h1 className="mt-2 font-editorial text-4xl sm:text-5xl lg:text-6xl leading-tight max-w-3xl">
            Sacred Hills, Coastal Bays & Misty Valleys.
          </h1>
          <p className="mt-4 max-w-2xl text-sm sm:text-base text-white/80 leading-relaxed">
            Discover our two advertised tour package groupings covering Tirupati, Sabarimala, Goa,
            and Araku Valley. All displayed rates are indicative starting prices—reach out directly
            for tailored schedules and vehicle confirmations.
          </p>
        </div>
      </section>

      {/* Two Featured Package Groupings */}
      <section className="safe-container mt-10 sm:mt-14 space-y-10">
        {TOUR_PACKAGES.map((pkg, idx) => {
          const whatsappHref = buildWhatsAppUrl(
            BUSINESS_CONFIG.contact.whatsappNumber,
            `Hello ${BUSINESS_CONFIG.brand.name}, please share package details for ${pkg.title} (listed at indicative starting price ${formatINR(pkg.startingPrice)}).`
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
                  aspectClassName="aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[400px]"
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
                        Indicative Starting Price
                      </span>
                      <span className="text-3xl font-extrabold text-[#138A64]">
                        {formatINR(pkg.startingPrice)}
                      </span>
                    </div>
                  </div>

                  <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#687386]">
                    {pkg.editorialOverview}
                  </p>

                  <div className="mt-5 rounded-xl border border-[#101C35]/10 bg-[#FAFAF7] p-4 text-xs text-[#687386]">
                    <strong className="text-[#101C35]">Pricing & Details Note:</strong>{' '}
                    {pkg.disclaimer}
                  </div>
                </div>

                <div className="mt-7 flex flex-col sm:flex-row flex-wrap gap-3">
                  <Link
                    to={`/packages/${pkg.id}`}
                    className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#101C35] px-5 text-sm font-bold text-white hover:bg-[#18294A]"
                  >
                    <span>View Destination Gallery</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() =>
                      handleEnquireBook(pkg.id, pkg.destinations[0], pkg.recommendedVehicleId)
                    }
                    className="inline-flex min-h-[46px] flex-1 items-center justify-center rounded-xl bg-[#138A64] px-5 text-sm font-bold text-white hover:bg-[#0E6F50] cursor-pointer"
                  >
                    Book / Request Quote
                  </button>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#138A64]/35 bg-[#E9F5EF] px-4 text-sm font-bold text-[#0E6F50] hover:bg-[#138A64] hover:text-white transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Contact for Details</span>
                  </a>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* Individual Destination Editorial Spreads (Tirupati, Sabarimala, Goa, Araku Valley) */}
      <section className="safe-container mt-16 sm:mt-24">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#138A64]">
            Destination Highlights
          </span>
          <h2 className="mt-2 font-editorial text-3xl sm:text-4xl text-[#101C35]">
            Explore Each Destination Corridor.
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {DESTINATION_HIGHLIGHTS.map((dest) => {
            const pkgId =
              dest.id === 'tirupati' || dest.id === 'sabarimala'
                ? 'tirupati-sabarimala'
                : 'goa-araku';
            return (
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

                  <div className="mt-5 pt-4 border-t border-[#101C35]/10 flex items-center justify-between gap-3">
                    <Link
                      to={`/packages/${pkgId}`}
                      className="text-xs font-bold text-[#101C35] hover:text-[#138A64] inline-flex items-center gap-1"
                    >
                      <span>Package Details</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() =>
                        handleEnquireBook(
                          pkgId,
                          dest.name,
                          dest.id === 'goa' ? 'traveller-17' : 'innova-crysta'
                        )
                      }
                      className="inline-flex min-h-[40px] items-center rounded-lg bg-[#E9F5EF] px-3.5 text-xs font-bold text-[#0E6F50] hover:bg-[#138A64] hover:text-white transition-colors cursor-pointer"
                    >
                      Plan Trip to {dest.name}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
