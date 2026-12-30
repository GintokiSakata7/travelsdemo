import React, { useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, CarFront, Compass, Ticket } from 'lucide-react';
import { BookingModeHeader } from '../../components/booking/BookingModeHeader';
import { ResponsiveImage } from '../../components/common/ResponsiveImage';
import { useAppState } from '../../hooks/useAppState';

export const BookHubPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { departures, vehicleCategories } = useAppState();

  const modeParam = searchParams.get('mode');

  useEffect(() => {
    if (modeParam === 'seats') navigate('/book/seats', { replace: true });
    else if (modeParam === 'private') navigate('/book/private', { replace: true });
    else if (modeParam === 'package') navigate('/book/package', { replace: true });
  }, [modeParam, navigate]);

  const activeDeparturesCount = departures.filter(
    (d) => d.status !== 'Cancelled (Demo)' && d.status !== 'Departed (Demo)'
  ).length;

  return (
    <div className="bg-[#FAFAF7] min-h-screen pb-20">
      <BookingModeHeader
        activeMode="hub"
        title="How Would You Like to Travel?"
        subtitle="Pick the reservation path tailored to your group—individual coach seats, an entire private vehicle, or a destination package."
      />

      <div className="safe-container mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Mode 1: Shared-Seat */}
        <article className="rounded-2xl border border-[#101C35]/12 bg-white overflow-hidden shadow-xs flex flex-col justify-between">
          <div>
            <ResponsiveImage
              src="/images/fleet/traveller-17-highway-tour.webp"
              alt="Scheduled shared-seat group departure coach"
              aspectClassName="aspect-[16/10]"
            />
            <div className="p-6">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#138A64]">
                <Ticket className="h-3.5 w-3.5" />
                {activeDeparturesCount} Sample Departures Open
              </span>
              <h2 className="mt-2 font-editorial text-2xl text-[#101C35]">Book Shared Seats</h2>
              <p className="mt-2 text-sm text-[#687386] leading-relaxed">
                For 1–4+ solo travellers or friends joining a scheduled coach departure and paying
                strictly per reserved seat.
              </p>
            </div>
          </div>
          <div className="p-6 pt-0">
            <Link
              to="/book/seats"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#138A64] text-sm font-bold text-white hover:bg-[#0E6F50]"
            >
              <span>Browse Scheduled Departures</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </article>

        {/* Mode 2: Private Vehicle Hire */}
        <article className="rounded-2xl border border-[#101C35]/12 bg-white overflow-hidden shadow-xs flex flex-col justify-between">
          <div>
            <ResponsiveImage
              src="/images/fleet/innova-crysta-exterior-front.webp"
              alt="Exclusive Toyota Innova Crysta private hire"
              aspectClassName="aspect-[16/10]"
            />
            <div className="p-6">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#101C35]">
                <CarFront className="h-3.5 w-3.5 text-[#138A64]" />
                {vehicleCategories.length} Exclusive Vehicle Categories
              </span>
              <h2 className="mt-2 font-editorial text-2xl text-[#101C35]">
                Hire a Private Vehicle
              </h2>
              <p className="mt-2 text-sm text-[#687386] leading-relaxed">
                Reserve an entire Innova Crysta (7 seats) or 17-Seater Traveller exclusively for your
                family with a clear itemized quote.
              </p>
            </div>
          </div>
          <div className="p-6 pt-0">
            <Link
              to="/book/private"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#101C35] text-sm font-bold text-white hover:bg-[#18294A]"
            >
              <span>Request Private Quote</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </article>

        {/* Mode 3: Tour Packages */}
        <article className="rounded-2xl border border-[#101C35]/12 bg-white overflow-hidden shadow-xs flex flex-col justify-between">
          <div>
            <ResponsiveImage
              src="/images/destinations/tirupati-tirumala-hills.webp"
              alt="Tirupati hills pilgrimage package"
              aspectClassName="aspect-[16/10]"
            />
            <div className="p-6">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9A6712]">
                <Compass className="h-3.5 w-3.5 text-[#138A64]" />
                Tirupati • Sabarimala • Goa • Araku
              </span>
              <h2 className="mt-2 font-editorial text-2xl text-[#101C35]">
                Book a Tour Package
              </h2>
              <p className="mt-2 text-sm text-[#687386] leading-relaxed">
                Select your specific destination independently and choose between group seats or a
                private charter quote.
              </p>
            </div>
          </div>
          <div className="p-6 pt-0">
            <Link
              to="/book/package"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-[#138A64] bg-[#E9F5EF] text-sm font-bold text-[#0E6F50] hover:bg-[#138A64] hover:text-white transition-colors"
            >
              <span>Choose Destination Package</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </article>
      </div>
    </div>
  );
};
