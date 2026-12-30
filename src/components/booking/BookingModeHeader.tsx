import React from 'react';
import { Link } from 'react-router-dom';
import { CarFront, Compass, LayoutGrid, ShieldCheck, Ticket } from 'lucide-react';

export type BookingModeTab = 'hub' | 'seats' | 'private' | 'package';

interface BookingModeHeaderProps {
  activeMode: BookingModeTab;
  title: string;
  subtitle: string;
}

const MODE_TABS: {
  id: BookingModeTab;
  label: string;
  shortLabel: string;
  to: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'seats', label: 'Shared Seats', shortLabel: 'Seats', to: '/book/seats', icon: Ticket },
  { id: 'private', label: 'Private Vehicle', shortLabel: 'Private', to: '/book/private', icon: CarFront },
  { id: 'package', label: 'Tour Packages', shortLabel: 'Packages', to: '/book/package', icon: Compass },
  { id: 'hub', label: 'Compare All', shortLabel: 'All', to: '/book', icon: LayoutGrid },
];

export const BookingModeHeader: React.FC<BookingModeHeaderProps> = ({
  activeMode,
  title,
  subtitle,
}) => {
  return (
    <div className="border-b border-[#101C35]/10 bg-white">
      <div className="safe-container py-5 sm:py-7">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-[11px] font-semibold tracking-wide text-[#138A64]">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Suranna Travels • Interactive Booking Desk</span>
            </div>
            <h1 className="mt-1 font-editorial text-2xl sm:text-4xl text-[#101C35] tracking-tight">
              {title}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-[#687386]">{subtitle}</p>
          </div>

          <nav
            aria-label="Booking modes"
            className="inline-flex flex-wrap sm:flex-nowrap gap-1 rounded-2xl bg-[#F4F5F7] p-1 border border-[#101C35]/8 self-start lg:self-auto shrink-0"
          >
            {MODE_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeMode === tab.id;
              return (
                <Link
                  key={tab.id}
                  to={tab.to}
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-[#101C35] text-white shadow-sm'
                      : 'text-[#525D70] hover:bg-white/80 hover:text-[#101C35]'
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 shrink-0 ${isActive ? 'text-[#D6AC60]' : ''}`} />
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className="sm:hidden">{tab.shortLabel}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </div>
  );
};
