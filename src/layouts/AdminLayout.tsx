import React, { useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  CalendarRange,
  CarFront,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  CreditCard,
  FileText,
  Globe,
  LayoutDashboard,
  Menu,
  MessageSquareQuote,
  RotateCcw,
  Search,
  ShieldCheck,
  Ticket,
  UserCheck,
  X,
} from 'lucide-react';
import { BUSINESS_CONFIG } from '../config/business';
import { useAppState } from '../hooks/useAppState';
import { formatTimestamp } from '../utils/formatters';
import { BrandMark } from '../components/common/BrandMark';

const ADMIN_NAV = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Bookings', to: '/admin/bookings', icon: ClipboardList, end: false },
  { label: 'Departures & Seats', to: '/admin/departures', icon: Ticket, end: false },
  { label: 'Quote Requests', to: '/admin/quotes', icon: MessageSquareQuote, end: false },
  { label: 'Fleet', to: '/admin/fleet', icon: CarFront, end: false },
  { label: 'Drivers', to: '/admin/drivers', icon: UserCheck, end: false },
  { label: 'Trips & Dispatch', to: '/admin/trips', icon: CalendarRange, end: false },
  { label: 'Payments', to: '/admin/payments', icon: CreditCard, end: false },
  { label: 'Documents', to: '/admin/documents', icon: FileText, end: false },
];

const BREADCRUMB_TITLES: Record<string, string> = {
  '/admin': 'Overview',
  '/admin/bookings': 'Bookings',
  '/admin/departures': 'Departures & Seats',
  '/admin/quotes': 'Quote Requests',
  '/admin/fleet': 'Fleet Management',
  '/admin/drivers': 'Drivers',
  '/admin/trips': 'Trips & Dispatch',
  '/admin/payments': 'Payments & Receipts',
  '/admin/documents': 'Documents & WhatsApp Demo',
};

export const AdminLayout: React.FC = () => {
  const {
    adminEnteredDemo,
    setAdminEnteredDemo,
    activities,
    bookings,
    quotes,
    departures,
    resetDemoData,
    getCategoryUnitCounts,
    migratedNotice,
    dismissMigratedNotice,
  } = useAppState();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  const currentTitle = BREADCRUMB_TITLES[location.pathname] || 'Dashboard';

  const pendingCount = useMemo(
    () =>
      quotes.filter((q) => q.status === 'New Request' || q.status === 'Reviewing').length +
      bookings.filter(
        (b) => b.bookingStatus === 'Quote Requested' || b.bookingStatus === 'Follow-up Required'
      ).length,
    [quotes, bookings]
  );

  const innovaStats = getCategoryUnitCounts('innova-crysta');
  const travellerStats = getCategoryUnitCounts('traveller-17');
  const activeDeparturesCount = departures.filter(
    (d) => d.status !== 'Cancelled (Demo)' && d.status !== 'Departed (Demo)'
  ).length;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    navigate(`/admin/bookings?q=${encodeURIComponent(trimmed)}`);
  };

  if (!adminEnteredDemo) {
    return (
      <div className="min-h-screen bg-[#101C35] text-white flex flex-col justify-between p-4 sm:p-8">
        <div className="flex items-center justify-between max-w-5xl w-full mx-auto">
          <Link to="/">
            <BrandMark variant="light" subtitle="Travel Operations Suite" />
          </Link>
          <Link
            to="/"
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-white/20 px-4 py-2 text-xs font-semibold text-white/90 hover:bg-white/10"
          >
            <Globe className="h-4 w-4" />
            <span>Return to Website</span>
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="max-w-xl w-full mx-auto my-8 rounded-2xl border border-white/15 bg-[#18294A] p-6 sm:p-10 shadow-2xl"
        >
          <span className="inline-flex items-center gap-2 rounded-full bg-[#138A64]/20 border border-[#138A64]/40 px-3 py-1 text-xs font-semibold text-[#E9F5EF]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#138A64]" />
            Client Operations Demonstration — No Login Credentials Required
          </span>

          <h1 className="mt-5 font-editorial text-3xl sm:text-4xl text-white">
            {BUSINESS_CONFIG.brand.name} Dispatch & Booking Workspace
          </h1>
          <p className="mt-3 text-sm sm:text-base leading-relaxed text-white/75">
            Preview how bookings submitted on the customer website appear instantaneously across
            trip dispatch, fleet availability, driver allocation, simulated receipts, and WhatsApp
            automation workflows.
          </p>

          <div className="mt-6 grid grid-cols-3 gap-3 rounded-xl bg-[#101C35]/70 p-4 border border-white/10 text-xs">
            <div>
              <span className="text-white/60 block">Scheduled Departures</span>
              <span className="text-lg font-bold text-white">{activeDeparturesCount} Demo Runs</span>
            </div>
            <div>
              <span className="text-white/60 block">Quote Requests</span>
              <span className="text-lg font-bold text-[#D6AC60]">{quotes.length} Records</span>
            </div>
            <div>
              <span className="text-white/60 block">Operational Fleet</span>
              <span className="text-lg font-bold text-[#138A64]">
                {innovaStats.operational + travellerStats.operational} Units Ready
              </span>
            </div>
          </div>

          <div className="mt-7 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => setAdminEnteredDemo(true)}
              className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#138A64] px-6 py-3 text-sm font-bold text-white hover:bg-[#0E6F50] transition-colors cursor-pointer"
            >
              <LayoutDashboard className="h-4 w-4" />
              <span>Enter Demo Dashboard</span>
            </button>
            <Link
              to="/book"
              className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-white/20 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
            >
              Try Customer Booking
            </Link>
          </div>

          <p className="mt-5 text-[11px] text-white/55">
            All state changes persist locally in your browser via LocalStorage. You can reset to the
            seeded dataset anytime inside the workspace.
          </p>
        </motion.div>

        <div className="max-w-5xl w-full mx-auto text-center text-xs text-white/45">
          {BUSINESS_CONFIG.brand.demoNotice}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAF7] text-[#101C35] flex">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 bg-[#101C35] text-white transition-all duration-300 border-r border-white/10 ${
          collapsed ? 'w-[80px]' : 'w-[264px]'
        }`}
      >
        <div className="flex h-16 items-center justify-between px-4 border-b border-white/10">
          {!collapsed ? (
            <Link to="/admin" className="min-w-0">
              <BrandMark variant="light" compact subtitle="Ops Demo" />
            </Link>
          ) : (
            <Link to="/admin" aria-label="Admin Overview" className="mx-auto">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#138A64] text-xs font-extrabold">
                ST
              </span>
            </Link>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:inline-flex h-8 w-8 items-center justify-center rounded-md text-white/70 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5" aria-label="Admin Sidebar">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `flex min-h-[44px] items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#138A64] text-white shadow-xs'
                      : 'text-white/75 hover:bg-white/10 hover:text-white'
                  } ${collapsed ? 'justify-center px-2' : ''}`
                }
              >
                <Icon className="h-4.5 w-4.5 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-3 space-y-2">
          <Link
            to="/"
            title={collapsed ? 'Return to Website' : undefined}
            className={`flex min-h-[44px] items-center gap-3 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm font-semibold text-white/90 hover:bg-white/15 transition-colors ${
              collapsed ? 'justify-center px-2' : ''
            }`}
          >
            <Globe className="h-4 w-4 shrink-0 text-[#D6AC60]" />
            {!collapsed && <span>Return to Website</span>}
          </Link>
        </div>
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 z-40 bg-[#0A1224]/60 backdrop-blur-xs lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="fixed top-0 left-0 bottom-0 z-50 flex w-[82%] max-w-xs flex-col bg-[#101C35] text-white shadow-2xl lg:hidden"
            >
              <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
                <BrandMark variant="light" compact subtitle="Ops Demo" />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close admin menu"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-white/80 hover:bg-white/10 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="flex-1 overflow-y-auto p-3 space-y-1">
                {ADMIN_NAV.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      onClick={() => setMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        `flex min-h-[46px] items-center gap-3 rounded-lg px-3.5 text-sm font-medium ${
                          isActive
                            ? 'bg-[#138A64] text-white'
                            : 'text-white/80 hover:bg-white/10'
                        }`
                      }
                    >
                      <Icon className="h-4.5 w-4.5 shrink-0" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </nav>
              <div className="border-t border-white/10 p-3 space-y-2">
                <Link
                  to="/"
                  className="flex min-h-[46px] items-center gap-3 rounded-lg border border-white/15 bg-white/5 px-3.5 text-sm font-semibold text-white"
                >
                  <Globe className="h-4 w-4 text-[#D6AC60]" />
                  <span>Return to Website</span>
                </Link>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Admin Header */}
        <header className="sticky top-0 z-30 border-b border-[#101C35]/10 bg-white/95 backdrop-blur-md">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open admin menu"
                className="inline-flex lg:hidden h-11 w-11 items-center justify-center rounded-lg border border-[#101C35]/15 text-[#101C35] cursor-pointer"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs text-[#687386]">
                  <Link to="/admin" className="hover:text-[#101C35]">
                    Admin Demo
                  </Link>
                  <span>/</span>
                  <span className="truncate font-medium text-[#101C35]">{currentTitle}</span>
                </div>
                <p className="truncate text-sm sm:text-base font-bold text-[#101C35]">
                  {currentTitle}
                </p>
              </div>
            </div>

            {/* Search & Utility Actions */}
            <div className="flex items-center gap-2 sm:gap-3">
              <form onSubmit={handleSearchSubmit} className="hidden md:flex items-center relative">
                <Search className="h-4 w-4 text-[#687386] absolute left-3 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search booking ref, route, guest..."
                  className="h-10 w-56 lg:w-64 rounded-lg border border-[#101C35]/15 bg-[#FAFAF7] pl-9 pr-3 text-xs text-[#101C35] placeholder:text-[#687386] focus:border-[#138A64] focus:bg-white focus:outline-none"
                />
              </form>

              {/* Notification Bell */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((o) => !o)}
                  aria-label="Notifications"
                  className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#101C35]/15 bg-white text-[#101C35] hover:bg-[#FAFAF7] cursor-pointer"
                >
                  <Bell className="h-4.5 w-4.5" />
                  {(pendingCount > 0 || activities.length > 0) && (
                    <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#138A64]" />
                  )}
                </button>
                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-xl border border-[#101C35]/15 bg-white p-3 shadow-xl z-40">
                    <div className="flex items-center justify-between border-b border-[#101C35]/10 pb-2">
                      <span className="text-xs font-bold text-[#101C35]">
                        Recent Demo Activity
                      </span>
                      <button
                        type="button"
                        onClick={() => setNotifOpen(false)}
                        className="text-xs text-[#687386] hover:text-[#101C35] cursor-pointer"
                      >
                        Close
                      </button>
                    </div>
                    <div className="mt-2 max-h-64 overflow-y-auto divide-y divide-[#101C35]/8">
                      {activities.slice(0, 6).map((act) => (
                        <div key={act.id} className="py-2">
                          <p className="text-xs font-semibold text-[#101C35]">{act.title}</p>
                          <p className="text-[11px] text-[#687386] mt-0.5">{act.detail}</p>
                          <p className="text-[10px] text-[#687386]/75 mt-1">
                            {formatTimestamp(act.timestamp)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Reset Demo Button */}
              <button
                type="button"
                onClick={() => setResetConfirmOpen(true)}
                title="Reset Demo Data to Initial State"
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#101C35]/15 bg-[#FAFAF7] px-2.5 sm:px-3 text-xs font-semibold text-[#18294A] hover:bg-[#E9F5EF] hover:text-[#138A64] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Reset Demo</span>
              </button>

              {/* Demo Profile Pill */}
              <button
                type="button"
                onClick={() => setAdminEnteredDemo(false)}
                title="Demo Operator Account (Click to view demo intro)"
                className="hidden sm:inline-flex h-10 items-center gap-2 rounded-lg bg-[#101C35] px-3 text-xs font-semibold text-white cursor-pointer hover:bg-[#18294A]"
              >
                <span className="h-2 w-2 rounded-full bg-[#138A64]" />
                <span>Dispatch Demo</span>
              </button>
            </div>
          </div>
        </header>

        {/* Subtle persistent demo status banner */}
        <div className="border-b border-[#138A64]/15 bg-[#E9F5EF]/60 px-4 py-2 sm:px-6 text-xs text-[#0E6F50] flex flex-wrap items-center justify-between gap-2">
          <span>
            <strong>Connected Operations Demo:</strong> Shared-seat inventory, quote builder, and
            date-checked dispatch sync live with the customer website.
          </span>
          <Link to="/book" className="font-bold underline hover:text-[#101C35]">
            Open Customer Booking Hub →
          </Link>
        </div>

        {migratedNotice && (
          <div className="border-b border-[#D6AC60]/30 bg-[#FFF8EB] px-4 py-2.5 sm:px-6 text-xs text-[#6B4E16] flex items-center justify-between gap-3">
            <span>{migratedNotice}</span>
            <button
              type="button"
              onClick={dismissMigratedNotice}
              className="shrink-0 font-bold underline cursor-pointer hover:text-[#101C35]"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Route Outlet */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Reset Demo Confirmation Modal */}
      {resetConfirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A1224]/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl border border-[#101C35]/15">
            <h3 className="text-lg font-bold text-[#101C35]">Reset Demo Dataset?</h3>
            <p className="mt-2 text-sm text-[#687386]">
              This restores the seeded v2 demo departures, seat inventory, quote requests, private
              dispatch schedules, operational fleet units, and driver roster. Any live test entries
              saved in LocalStorage will be cleared.
            </p>
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setResetConfirmOpen(false)}
                className="min-h-[42px] rounded-lg border border-[#101C35]/15 px-4 text-xs font-semibold text-[#101C35] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  resetDemoData();
                  setResetConfirmOpen(false);
                }}
                className="min-h-[42px] rounded-lg bg-[#138A64] px-4 text-xs font-bold text-white hover:bg-[#0E6F50] cursor-pointer"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
