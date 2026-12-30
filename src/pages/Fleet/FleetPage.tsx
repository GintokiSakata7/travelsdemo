import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Info, Luggage, Scale, Users, Wind } from 'lucide-react';
import { useAppState } from '../../hooks/useAppState';
import { ResponsiveImage } from '../../components/common/ResponsiveImage';
import type { VehicleCategoryId } from '../../config/business';

export const FleetPage: React.FC = () => {
  const { vehicleCategories, getCategoryUnitCounts, updatePrivateHireDraft } = useAppState();
  const navigate = useNavigate();

  const handleRequestPrivateHire = (vehicleId: VehicleCategoryId) => {
    updatePrivateHireDraft({ vehicleCategoryId: vehicleId });
    navigate(`/book/private?vehicle=${vehicleId}`);
  };

  return (
    <div className="bg-[#FAFAF7] pb-20">
      <section className="bg-[#101C35] text-white py-14 sm:py-20">
        <div className="safe-container">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#D6AC60]">
            Exclusive Private Vehicle Fleet
          </span>
          <h1 className="mt-2 font-editorial text-4xl sm:text-5xl lg:text-6xl leading-tight max-w-3xl">
            Find the Right Ride for Every Journey.
          </h1>
          <p className="mt-4 max-w-2xl text-sm sm:text-base text-white/80 leading-relaxed">
            Compare cabin capacity, seating layout, air conditioning, and luggage suitability for
            our Toyota Innova Crysta and 17-Seater Traveller. Private hire quotations are prepared
            around your actual route, dates, and requirements—never guessed from a flat per-km
            multiplier.
          </p>
        </div>
      </section>

      <section className="safe-container mt-10 sm:mt-14 space-y-10">
        {vehicleCategories.map((veh) => {
          const counts = getCategoryUnitCounts(veh.id);
          return (
            <article
              key={veh.id}
              className="rounded-2xl border border-[#101C35]/12 bg-white overflow-hidden shadow-xs"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12">
                <div className="lg:col-span-7 p-4 sm:p-6 bg-[#FAFAF7] border-b lg:border-b-0 lg:border-r border-[#101C35]/10">
                  <ResponsiveImage
                    src={veh.heroImage}
                    alt={veh.name}
                    aspectClassName="aspect-[16/10] rounded-xl"
                  />
                  <div className="mt-3 grid grid-cols-3 gap-2.5">
                    {veh.gallery.map((img) => (
                      <Link
                        key={img.src}
                        to={`/fleet/${veh.id}`}
                        className="block overflow-hidden rounded-lg border border-[#101C35]/10 group"
                      >
                        <ResponsiveImage
                          src={img.src}
                          alt={img.alt}
                          aspectClassName="aspect-[4/3]"
                          imgClassName="transition-transform duration-500 group-hover:scale-105"
                        />
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E9F5EF] px-3 py-1 text-xs font-bold text-[#0E6F50]">
                        {counts.operational} Operational Fleet Units (Demo)
                      </span>
                      <span className="text-xs font-medium text-[#687386]">
                        Date availability checked on enquiry
                      </span>
                    </div>

                    <h2 className="mt-4 font-editorial text-3xl text-[#101C35]">{veh.name}</h2>
                    <p className="mt-1 text-sm font-medium text-[#138A64]">{veh.tagline}</p>

                    <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
                      <div className="rounded-xl bg-[#FAFAF7] border border-[#101C35]/10 p-3">
                        <span className="text-[#687386] block">Capacity</span>
                        <span className="mt-0.5 font-bold text-[#101C35] inline-flex items-center gap-1.5">
                          <Users className="h-3.5 w-3.5 text-[#138A64]" />
                          {veh.seats} Seats
                        </span>
                      </div>
                      <div className="rounded-xl bg-[#FAFAF7] border border-[#101C35]/10 p-3">
                        <span className="text-[#687386] block">Climate</span>
                        <span className="mt-0.5 font-bold text-[#101C35] inline-flex items-center gap-1.5">
                          <Wind className="h-3.5 w-3.5 text-[#138A64]" />
                          Air Conditioned
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 rounded-xl bg-[#FAFAF7] border border-[#101C35]/10 p-3 text-xs">
                      <span className="font-bold text-[#101C35] inline-flex items-center gap-1.5">
                        <Luggage className="h-3.5 w-3.5 text-[#138A64]" />
                        Luggage Suitability
                      </span>
                      <p className="mt-1 text-[#687386]">{veh.luggageNote}</p>
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-[#687386]">
                      {veh.description}
                    </p>

                    <ul className="mt-4 space-y-2 text-xs text-[#18294A]">
                      {veh.amenities.map((amenity) => (
                        <li key={amenity} className="flex items-center gap-2">
                          <Check className="h-4 w-4 text-[#138A64] shrink-0" />
                          <span>{amenity}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#101C35]/10 bg-[#FAFAF7] p-3 text-[11px] text-[#687386]">
                      <Info className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#138A64]" />
                      <span>{veh.referenceTariffNote}</span>
                    </div>
                  </div>

                  <div className="mt-7 flex flex-col sm:flex-row gap-3">
                    <button
                      type="button"
                      onClick={() => handleRequestPrivateHire(veh.id)}
                      className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#138A64] px-5 text-sm font-bold text-white hover:bg-[#0E6F50] transition-colors cursor-pointer"
                    >
                      <span>Request Trip Quote</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    <Link
                      to={`/fleet/${veh.id}`}
                      className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-[#101C35]/15 bg-white px-5 text-sm font-semibold text-[#101C35] hover:bg-[#FAFAF7]"
                    >
                      Full Gallery &amp; Specs
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      <section id="compare" className="safe-container mt-14 sm:mt-20">
        <div className="rounded-2xl border border-[#101C35]/12 bg-white p-6 sm:p-8 shadow-xs">
          <div className="flex items-center gap-2.5">
            <Scale className="h-5 w-5 text-[#138A64]" />
            <h2 className="font-editorial text-2xl sm:text-3xl text-[#101C35]">
              Compare Vehicle Categories
            </h2>
          </div>
          <p className="mt-1 text-sm text-[#687386]">
            Select the category matching your passenger headcount, luggage needs, and travel mode.
          </p>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[560px] text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#101C35]/15 text-xs uppercase tracking-wider text-[#687386]">
                  <th className="py-3 pr-4 font-bold">Specification</th>
                  {vehicleCategories.map((v) => (
                    <th key={v.id} className="py-3 px-4 font-bold text-[#101C35]">
                      {v.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#101C35]/10">
                <tr>
                  <td className="py-3.5 pr-4 font-medium text-[#687386]">Passenger Capacity</td>
                  {vehicleCategories.map((v) => (
                    <td key={v.id} className="py-3.5 px-4 font-bold text-[#101C35]">
                      {v.seats} Passengers
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3.5 pr-4 font-medium text-[#687386]">Seating Arrangement</td>
                  {vehicleCategories.map((v) => (
                    <td key={v.id} className="py-3.5 px-4 text-[#101C35]">
                      {v.seatStyle}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3.5 pr-4 font-medium text-[#687386]">Air Conditioning</td>
                  {vehicleCategories.map((v) => (
                    <td key={v.id} className="py-3.5 px-4 text-[#101C35]">
                      {v.airConditioned ? 'Yes — Full Cabin AC' : 'Standard'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3.5 pr-4 font-medium text-[#687386]">Recommended Group Size</td>
                  {vehicleCategories.map((v) => (
                    <td key={v.id} className="py-3.5 px-4 text-xs text-[#687386]">
                      {v.groupSuitability}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3.5 pr-4 font-medium text-[#687386]">Quote &amp; Booking</td>
                  {vehicleCategories.map((v) => (
                    <td key={v.id} className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleRequestPrivateHire(v.id)}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#101C35] px-4 text-xs font-bold text-white hover:bg-[#138A64] transition-colors cursor-pointer"
                        >
                          <span>Request Private Quote</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                        {v.id === 'traveller-17' && (
                          <Link
                            to="/book/seats"
                            className="inline-flex min-h-[40px] items-center rounded-lg border border-[#138A64] px-3 text-xs font-bold text-[#0E6F50]"
                          >
                            Book Shared Seats
                          </Link>
                        )}
                      </div>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
};
