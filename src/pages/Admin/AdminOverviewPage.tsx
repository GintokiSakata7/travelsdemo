import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  CalendarCheck2,
  CarFront,
  ClipboardList,
  IndianRupee,
  TrendingUp,
} from 'lucide-react';
import { BUSINESS_CONFIG, type OverviewRange } from '../../config/business';
import { useAppState } from '../../context/AppContext';
import { formatDisplayDate, formatINR, formatTimestamp } from '../../utils/formatters';
import { AnimatedCounter } from '../../components/common/AnimatedCounter';

export const AdminOverviewPage: React.FC = () => {
  const { bookings, fleetUnits, trips, activities, getCategoryAvailabilityStats } = useAppState();
  const [range, setRange] = useState<OverviewRange>('30d');

  const liveSubmissions = useMemo(
    () => bookings.filter((b) => b.isLiveDemoSubmission),
    [bookings]
  );

  const liveBookingCount = liveSubmissions.length;
  const liveAdvanceRevenue = useMemo(
    () =>
      liveSubmissions.reduce(
        (acc, b) => acc + (b.paymentStatus === 'Advance Simulated' ? b.estimatedFare : 0),
        0
      ),
    [liveSubmissions]
  );

  const baseline = BUSINESS_CONFIG.adminOverviewBaseline[range];

  const totalBookingsDisplayed = baseline.totalBookings + liveBookingCount;
  const totalRevenueDisplayed = baseline.revenue + liveAdvanceRevenue;

  const onTripCount = useMemo(
    () => fleetUnits.filter((u) => u.availability === 'On Trip').length,
    [fleetUnits]
  );
  const availableCount = useMemo(
    () => fleetUnits.filter((u) => u.availability === 'Available').length,
    [fleetUnits]
  );
  const unavailableCount = useMemo(
    () => fleetUnits.filter((u) => u.availability === 'Unavailable').length,
    [fleetUnits]
  );

  const innovaStats = getCategoryAvailabilityStats('innova-crysta');
  const travellerStats = getCategoryAvailabilityStats('traveller-17');

  const trendData = useMemo(() => {
    const list: Array<{ label: string; bookings: number; revenue: number }> =
      baseline.trendSeries.map((pt) => ({
        label: pt.label,
        bookings: pt.bookings,
        revenue: pt.revenue,
      }));
    if (liveBookingCount > 0 && list.length > 0) {
      const last = list[list.length - 1];
      list[list.length - 1] = {
        ...last,
        bookings: last.bookings + liveBookingCount,
        revenue: last.revenue + liveAdvanceRevenue,
      };
    }
    return list;
  }, [baseline, liveBookingCount, liveAdvanceRevenue]);

  const maxRevenue = Math.max(...trendData.map((d) => d.revenue), 1);
  const maxBookings = Math.max(...trendData.map((d) => d.bookings), 1);

  const upcomingTrips = useMemo(
    () => trips.filter((t) => t.status === 'Upcoming' || t.status === 'Ongoing').slice(0, 5),
    [trips]
  );

  return (
    <div className="space-y-6">
      {/* Page Title & Range Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#138A64]">
            Illustrative Demo Baseline + Live Local Interactions
          </span>
          <h1 className="font-editorial text-2xl sm:text-3xl text-[#101C35] mt-0.5">
            Operations Overview
          </h1>
          <p className="text-xs text-[#687386] mt-0.5">
            {baseline.label}
            {liveBookingCount > 0 &&
              ` + ${liveBookingCount} new booking${liveBookingCount > 1 ? 's' : ''} added in this browser`}
          </p>
        </div>

        <div
          className="inline-flex rounded-xl border border-[#101C35]/12 bg-white p-1 self-start"
          role="group"
          aria-label="Date range filter"
        >
          {(
            [
              { id: 'today', label: 'Today' },
              { id: '7d', label: 'Last 7 days' },
              { id: '30d', label: 'Last 30 days' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setRange(opt.id)}
              className={`min-h-[38px] rounded-lg px-3.5 text-xs font-bold transition-colors cursor-pointer ${
                range === opt.id
                  ? 'bg-[#101C35] text-white'
                  : 'text-[#687386] hover:text-[#101C35]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* 4 Key KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-[#101C35]/12 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#687386]">
              Total Bookings
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E9F5EF] text-[#138A64]">
              <ClipboardList className="h-4.5 w-4.5" />
            </span>
          </div>
          <div className="mt-3 text-3xl font-extrabold text-[#101C35]">
            <AnimatedCounter value={totalBookingsDisplayed} />
          </div>
          <p className="mt-1 text-xs text-[#687386]">
            Illustrative demo count ({liveBookingCount} live added)
          </p>
        </div>

        <div className="rounded-2xl border border-[#101C35]/12 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#687386]">
              Estimated Revenue
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E9F5EF] text-[#138A64]">
              <IndianRupee className="h-4.5 w-4.5" />
            </span>
          </div>
          <div className="mt-3 text-3xl font-extrabold text-[#101C35]">
            <AnimatedCounter value={totalRevenueDisplayed} prefix="₹" />
          </div>
          <p className="mt-1 text-xs text-[#687386]">Illustrative booking revenue (Demo)</p>
        </div>

        <div className="rounded-2xl border border-[#101C35]/12 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#687386]">
              Vehicles On Trip
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#101C35]/10 text-[#101C35]">
              <CarFront className="h-4.5 w-4.5" />
            </span>
          </div>
          <div className="mt-3 text-3xl font-extrabold text-[#101C35]">
            <AnimatedCounter value={onTripCount} />
          </div>
          <p className="mt-1 text-xs text-[#687386]">
            Live demo fleet active ({innovaStats.onTrip} Innova • {travellerStats.onTrip} Traveller)
          </p>
        </div>

        <div className="rounded-2xl border border-[#101C35]/12 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#687386]">
              Vehicles Available
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E9F5EF] text-[#138A64]">
              <CalendarCheck2 className="h-4.5 w-4.5" />
            </span>
          </div>
          <div className="mt-3 text-3xl font-extrabold text-[#138A64]">
            <AnimatedCounter value={availableCount} />
          </div>
          <p className="mt-1 text-xs text-[#687386]">
            {innovaStats.available} Innova • {travellerStats.available} Traveller ready
            {unavailableCount > 0 ? ` (${unavailableCount} unavailable)` : ''}
          </p>
        </div>
      </div>

      {/* Charts Row: Revenue Bar Chart + Booking Trend + Fleet Utilization */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Revenue Graph */}
        <div className="lg:col-span-5 rounded-2xl border border-[#101C35]/12 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-[#101C35]">Revenue Trend (Demo Data)</h2>
              <p className="text-xs text-[#687386]">Rendered from selected local dataset</p>
            </div>
            <TrendingUp className="h-4.5 w-4.5 text-[#138A64]" />
          </div>

          <div className="mt-6 h-48 flex items-end justify-between gap-2 sm:gap-3 pt-4 border-b border-[#101C35]/10">
            {trendData.map((item) => {
              const heightPct = Math.max(8, Math.round((item.revenue / maxRevenue) * 100));
              return (
                <div
                  key={item.label}
                  className="flex-1 flex flex-col items-center justify-end h-full group"
                >
                  <span className="text-[10px] font-bold text-[#101C35] mb-1 opacity-80 group-hover:opacity-100">
                    ₹{Math.round(item.revenue / 1000)}k
                  </span>
                  <div
                    style={{ height: `${heightPct}%` }}
                    className="w-full max-w-[44px] rounded-t-lg bg-gradient-to-t from-[#101C35] to-[#138A64] transition-all duration-500"
                    title={`${item.label}: ${formatINR(item.revenue)}`}
                  />
                </div>
              );
            })}
          </div>
          <div className="mt-2 flex justify-between gap-2 text-[11px] font-semibold text-[#687386]">
            {trendData.map((item) => (
              <span key={item.label} className="flex-1 text-center truncate">
                {item.label}
              </span>
            ))}
          </div>
        </div>

        {/* Booking Trends Line/Bar Chart */}
        <div className="lg:col-span-4 rounded-2xl border border-[#101C35]/12 bg-white p-5 sm:p-6">
          <h2 className="text-sm font-bold text-[#101C35]">Booking Volume</h2>
          <p className="text-xs text-[#687386]">Trips logged per period</p>

          <div className="mt-6 space-y-3">
            {trendData.map((item) => {
              const widthPct = Math.max(8, Math.round((item.bookings / maxBookings) * 100));
              return (
                <div key={item.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-[#101C35]">{item.label}</span>
                    <span className="font-bold text-[#138A64]">{item.bookings} bookings</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[#FAFAF7] overflow-hidden border border-[#101C35]/8">
                    <div
                      style={{ width: `${widthPct}%` }}
                      className="h-full rounded-full bg-[#138A64] transition-all duration-500"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Fleet Utilization Overview */}
        <div className="lg:col-span-3 rounded-2xl border border-[#101C35]/12 bg-[#101C35] text-white p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-bold text-white">Fleet Utilization</h2>
            <p className="text-xs text-white/65 mt-0.5">Live unit status across categories</p>

            <div className="mt-6 space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="font-semibold">Innova Crysta</span>
                  <span className="text-[#E9F5EF] font-bold">
                    {innovaStats.onTrip}/{innovaStats.total} On Trip
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-white/15 overflow-hidden">
                  <div
                    style={{
                      width: `${Math.round(
                        (innovaStats.onTrip / Math.max(1, innovaStats.total)) * 100
                      )}%`,
                    }}
                    className="h-full bg-[#138A64] rounded-full"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="font-semibold">17-Seater Traveller</span>
                  <span className="text-[#D6AC60] font-bold">
                    {travellerStats.onTrip}/{travellerStats.total} On Trip
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-white/15 overflow-hidden">
                  <div
                    style={{
                      width: `${Math.round(
                        (travellerStats.onTrip / Math.max(1, travellerStats.total)) * 100
                      )}%`,
                    }}
                    className="h-full bg-[#D6AC60] rounded-full"
                  />
                </div>
              </div>
            </div>
          </div>

          <Link
            to="/admin/fleet"
            className="mt-6 inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-white/10 border border-white/15 px-4 text-xs font-bold text-white hover:bg-white/20"
          >
            <span>Manage Fleet Status</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Bottom Row: Recent Bookings, Upcoming Trips, Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Bookings */}
        <div className="lg:col-span-5 rounded-2xl border border-[#101C35]/12 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-[#101C35]">Recent Demo Bookings</h2>
            <Link
              to="/admin/bookings"
              className="text-xs font-bold text-[#138A64] hover:underline"
            >
              View All →
            </Link>
          </div>
          <div className="divide-y divide-[#101C35]/10">
            {bookings.slice(0, 5).map((b) => (
              <div key={b.id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#101C35] truncate">
                    {b.reference} — {b.customerName}
                  </p>
                  <p className="text-[11px] text-[#687386] truncate">
                    {b.pickup} → {b.destination} • {formatDisplayDate(b.travelDate)}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-[#E9F5EF] px-2.5 py-1 text-[10px] font-bold text-[#0E6F50]">
                  {b.bookingStatus}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Trips */}
        <div className="lg:col-span-4 rounded-2xl border border-[#101C35]/12 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-[#101C35]">Upcoming & Active Trips</h2>
            <Link to="/admin/trips" className="text-xs font-bold text-[#138A64] hover:underline">
              Schedule →
            </Link>
          </div>
          <div className="space-y-3">
            {upcomingTrips.map((t) => (
              <div
                key={t.id}
                className="rounded-xl border border-[#101C35]/10 bg-[#FAFAF7] p-3 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#101C35]">{t.routeLabel}</span>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                      t.status === 'Ongoing'
                        ? 'bg-[#138A64] text-white'
                        : 'bg-[#101C35]/10 text-[#101C35]'
                    }`}
                  >
                    {t.status}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[#687386]">
                  {formatDisplayDate(t.travelDate)} • {t.passengers} Guests •{' '}
                  {t.driverId ? 'Driver Assigned' : 'Needs Driver'}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activities */}
        <div className="lg:col-span-3 rounded-2xl border border-[#101C35]/12 bg-white p-5 sm:p-6">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="h-4 w-4 text-[#138A64]" />
            <h2 className="text-sm font-bold text-[#101C35]">Recent Activity</h2>
          </div>
          <div className="space-y-3.5">
            {activities.slice(0, 5).map((act) => (
              <div key={act.id} className="border-l-2 border-[#138A64]/40 pl-3">
                <p className="text-xs font-bold text-[#101C35]">{act.title}</p>
                <p className="text-[11px] text-[#687386] mt-0.5 line-clamp-2">{act.detail}</p>
                <span className="text-[10px] text-[#687386]/70 block mt-1">
                  {formatTimestamp(act.timestamp)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
