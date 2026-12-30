import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarRange,
  CarFront,
  CheckCircle2,
  ClipboardList,
  IndianRupee,
  MessageSquareQuote,
  Ticket,
} from 'lucide-react';
import { BUSINESS_CONFIG, type OverviewRange } from '../../config/business';
import { useAppState } from '../../hooks/useAppState';
import { formatDisplayDate, formatINR, formatTimestamp } from '../../utils/formatters';

export const AdminOverviewPage: React.FC = () => {
  const {
    bookings,
    departures,
    quotes,
    fleetUnits,
    trips,
    activities,
    getCategoryUnitCounts,
    getDepartureAvailability,
  } = useAppState();

  const [range, setRange] = useState<OverviewRange>('30d');
  const baseline = BUSINESS_CONFIG.adminOverviewBaseline[range];

  const liveMetrics = useMemo(() => {
    const activeDepartures = departures.filter(
      (d) => d.status !== 'Cancelled (Demo)' && d.status !== 'Departed (Demo)'
    );
    let sharedSeatsReserved = 0;
    let sharedSeatsAvailable = 0;
    for (const dep of activeDepartures) {
      const stats = getDepartureAvailability(dep.id);
      sharedSeatsReserved += stats.reservedSeats;
      sharedSeatsAvailable += stats.availableSeats;
    }

    const openQuotes = quotes.filter(
      (q) => q.status !== 'Accepted (Demo)' && q.status !== 'Declined' && q.status !== 'Expired'
    );
    const openQuotationValue = openQuotes.reduce(
      (sum, q) => sum + (q.grandTotal !== null ? q.grandTotal : 0),
      0
    );

    const activeConfirmedTrips = trips.filter(
      (t) => t.status === 'Upcoming' || t.status === 'Ongoing'
    ).length;

    const validBookings = bookings.filter((b) => b.bookingStatus !== 'Cancelled (Demo)');
    const confirmedBookingValue = validBookings.reduce(
      (sum, b) => sum + (b.bookingValue !== null ? b.bookingValue : 0),
      0
    );
    const simulatedAdvanceCollected = bookings
      .filter((b) => b.paymentStatus !== 'Refunded (Demo)')
      .reduce((sum, b) => sum + b.amountCollectedDemo, 0);
    const pendingBalance = validBookings.reduce((sum, b) => {
      if (b.bookingValue === null) return sum;
      return sum + Math.max(0, b.bookingValue - b.amountCollectedDemo);
    }, 0);

    return {
      totalBookingRecords: bookings.length,
      sharedSeatsReserved,
      sharedSeatsAvailable,
      activeDeparturesCount: activeDepartures.length,
      openQuotesCount: openQuotes.length,
      openQuotationValue,
      activeConfirmedTrips,
      confirmedBookingValue,
      simulatedAdvanceCollected,
      pendingBalance,
    };
  }, [bookings, departures, quotes, trips, getDepartureAvailability]);

  const innovaCounts = getCategoryUnitCounts('innova-crysta');
  const travellerCounts = getCategoryUnitCounts('traveller-17');
  const maxTrendValue = Math.max(1, ...baseline.trendSeries.map((t) => t.value));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E9F5EF] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#0E6F50]">
            Operations Command · Connected State
          </span>
          <h1 className="mt-2 font-editorial text-2xl sm:text-3xl text-[#101C35]">
            Travel Operations Overview
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#687386]">
            Separates illustrative historical benchmark data from live shared-seat, quote builder,
            and dispatch actions recorded during this session.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-[#101C35]/15 bg-white p-1 self-start sm:self-auto">
          {(
            [
              { id: 'today', label: 'Today' },
              { id: '7d', label: 'Last 7 Days' },
              { id: '30d', label: 'Last 30 Days' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setRange(tab.id)}
              className={`min-h-[36px] rounded-md px-3 text-xs font-semibold transition-colors cursor-pointer ${
                range === tab.id
                  ? 'bg-[#101C35] text-white'
                  : 'text-[#687386] hover:text-[#101C35]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Live Operations KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Link
          to="/admin/departures"
          className="rounded-xl border border-[#101C35]/12 bg-white p-5 hover:border-[#138A64]/45 transition-colors"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-[#687386]">
            <span>Shared Seats Reserved</span>
            <Ticket className="h-4 w-4 text-[#138A64]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#101C35]">
            {liveMetrics.sharedSeatsReserved} Seats
          </p>
          <p className="mt-1 text-xs text-[#0E6F50] font-semibold">
            {liveMetrics.sharedSeatsAvailable} seats open across {liveMetrics.activeDeparturesCount}{' '}
            demo runs
          </p>
        </Link>

        <Link
          to="/admin/quotes"
          className="rounded-xl border border-[#101C35]/12 bg-white p-5 hover:border-[#138A64]/45 transition-colors"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-[#687386]">
            <span>Open Quote Requests</span>
            <MessageSquareQuote className="h-4 w-4 text-[#D6AC60]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#101C35]">
            {liveMetrics.openQuotesCount} Open
          </p>
          <p className="mt-1 text-xs text-[#687386]">
            Private &amp; custom itineraries awaiting approval
          </p>
        </Link>

        <Link
          to="/admin/trips"
          className="rounded-xl border border-[#101C35]/12 bg-white p-5 hover:border-[#138A64]/45 transition-colors"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-[#687386]">
            <span>Confirmed Exclusive Trips</span>
            <CalendarRange className="h-4 w-4 text-[#138A64]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#101C35]">
            {liveMetrics.activeConfirmedTrips} Dispatches
          </p>
          <p className="mt-1 text-xs text-[#687386]">
            Managed separately from shared departures
          </p>
        </Link>

        <Link
          to="/admin/fleet"
          className="rounded-xl border border-[#101C35]/12 bg-white p-5 hover:border-[#138A64]/45 transition-colors"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-[#687386]">
            <span>Operational Fleet Units</span>
            <CarFront className="h-4 w-4 text-[#101C35]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#101C35]">
            {innovaCounts.operational + travellerCounts.operational} / {fleetUnits.length} Ready
          </p>
          <p className="mt-1 text-xs text-[#687386]">
            Innova: {innovaCounts.operational} · Traveller: {travellerCounts.operational}
          </p>
        </Link>
      </div>

      {/* Financial Breakdown & Illustrative Historical Benchmark */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Financial Accounting Clarity */}
        <div className="lg:col-span-5 rounded-xl border border-[#101C35]/12 bg-white p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#101C35]">
                Live Ledger Separation (Demo)
              </h2>
              <IndianRupee className="h-4 w-4 text-[#138A64]" />
            </div>
            <p className="mt-1 text-xs text-[#687386]">
              Pending quotations and uncollected balances are never misreported as collected cash.
            </p>

            <div className="mt-4 space-y-3">
              <div className="rounded-lg bg-[#E9F5EF]/70 p-3 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#0E6F50]">
                    Simulated Advances Collected
                  </p>
                  <p className="text-[11px] text-[#0E6F50]/80">Demo advance actions recorded</p>
                </div>
                <span className="text-base font-extrabold text-[#0E6F50]">
                  {formatINR(liveMetrics.simulatedAdvanceCollected)}
                </span>
              </div>

              <div className="rounded-lg bg-[#FAFAF7] border border-[#101C35]/10 p-3 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#101C35]">
                    Confirmed &amp; Seat Booking Value
                  </p>
                  <p className="text-[11px] text-[#687386]">
                    Excludes unapproved open quote requests
                  </p>
                </div>
                <span className="text-base font-bold text-[#101C35]">
                  {formatINR(liveMetrics.confirmedBookingValue)}
                </span>
              </div>

              <div className="rounded-lg bg-[#FAFAF7] border border-[#101C35]/10 p-3 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#101C35]">
                    Pending Estimated Balance
                  </p>
                  <p className="text-[11px] text-[#687386]">Remaining after demo advance</p>
                </div>
                <span className="text-base font-bold text-[#101C35]">
                  {formatINR(liveMetrics.pendingBalance)}
                </span>
              </div>

              <div className="rounded-lg bg-[#FFF8EB] border border-[#D6AC60]/30 p-3 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#7A5413]">
                    Open Quotation Pipeline (Not Collected)
                  </p>
                  <p className="text-[11px] text-[#7A5413]/85">
                    Awaiting customer acceptance
                  </p>
                </div>
                <span className="text-base font-bold text-[#7A5413]">
                  {formatINR(liveMetrics.openQuotationValue)}
                </span>
              </div>
            </div>
          </div>

          <Link
            to="/admin/payments"
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#138A64] hover:underline"
          >
            <span>Open Payment Simulation Ledger</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Illustrative Historical Benchmark Chart */}
        <div className="lg:col-span-7 rounded-xl border border-[#101C35]/12 bg-white p-5 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <span className="inline-block rounded bg-[#101C35]/8 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#101C35]">
                  Illustrative Historical Showcase Data
                </span>
                <h2 className="mt-1.5 text-sm font-bold text-[#101C35]">{baseline.label}</h2>
              </div>
              <div className="flex gap-5 text-right">
                <div>
                  <p className="text-[11px] text-[#687386]">Sample Reference Bookings</p>
                  <p className="text-lg font-extrabold text-[#101C35]">
                    {baseline.sampleBookings}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#687386]">Sample Reference Value</p>
                  <p className="text-lg font-extrabold text-[#138A64]">
                    {formatINR(baseline.sampleBookingValue)}
                  </p>
                </div>
              </div>
            </div>

            {/* Clean Responsive Trend Bar Chart */}
            <div className="mt-6 grid grid-cols-4 sm:grid-cols-7 gap-3 items-end h-44 pt-4">
              {baseline.trendSeries.map((pt) => {
                const heightPct = Math.max(8, Math.round((pt.value / maxTrendValue) * 100));
                return (
                  <div key={pt.label} className="flex flex-col items-center h-full justify-end">
                    <span className="text-[10px] font-bold text-[#101C35] mb-1">
                      {pt.bookings}b
                    </span>
                    <div className="w-full max-w-[36px] flex-1 flex items-end">
                      <div
                        className="w-full rounded-t-md bg-[#138A64]/85 hover:bg-[#101C35] transition-colors"
                        style={{ height: `${heightPct}%` }}
                        title={`${pt.label}: ${pt.bookings} bookings (${formatINR(pt.value)})`}
                      />
                    </div>
                    <span className="mt-2 text-[11px] font-semibold text-[#687386]">
                      {pt.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="mt-4 text-[11px] text-[#687386]">
            Historical reference figures ({baseline.sampleBookings} sample bookings /{' '}
            {formatINR(baseline.sampleBookingValue)}) are shown for demonstration context and kept
            separate from your {liveMetrics.totalBookingRecords} active booking records below.
          </p>
        </div>
      </div>

      {/* Bottom: Recent Bookings & Live Activity */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-xl border border-[#101C35]/12 bg-white p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-[#101C35] flex items-center gap-2">
              <ClipboardList className="h-4 w-4 text-[#138A64]" />
              <span>Recent Connected Bookings ({bookings.length})</span>
            </h2>
            <Link
              to="/admin/bookings"
              className="text-xs font-bold text-[#138A64] hover:underline"
            >
              View All →
            </Link>
          </div>
          <div className="divide-y divide-[#101C35]/10">
            {bookings.slice(0, 5).map((b) => (
              <div
                key={b.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#101C35]">
                      {b.reference}
                    </span>
                    <span className="rounded bg-[#101C35]/8 px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#101C35]">
                      {b.bookingType}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-[#101C35] mt-0.5">
                    {b.customerName} — {b.pickup} → {b.destination}
                  </p>
                  <p className="text-[11px] text-[#687386]">
                    {formatDisplayDate(b.travelDate)} ·{' '}
                    {b.bookingType === 'shared-seat'
                      ? `${b.reservedSeats || b.passengers} seat(s)`
                      : `${b.passengers} pax`}
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <span className="inline-block rounded-full bg-[#E9F5EF] px-2.5 py-0.5 text-[11px] font-bold text-[#0E6F50]">
                    {b.bookingStatus}
                  </span>
                  <p className="mt-1 text-xs font-bold text-[#101C35]">
                    {b.bookingValue !== null ? formatINR(b.bookingValue) : 'Quote Open'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-[#101C35]/12 bg-white p-5">
          <h2 className="text-sm font-bold text-[#101C35] flex items-center gap-2 mb-4">
            <CheckCircle2 className="h-4 w-4 text-[#138A64]" />
            <span>Operational Audit Stream</span>
          </h2>
          <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
            {activities.slice(0, 8).map((act) => (
              <div
                key={act.id}
                className="rounded-lg border border-[#101C35]/10 bg-[#FAFAF7] p-3 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#101C35]">{act.title}</span>
                  <span className="text-[10px] text-[#687386]">
                    {formatTimestamp(act.timestamp)}
                  </span>
                </div>
                <p className="mt-1 text-[#687386]">{act.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
