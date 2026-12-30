import React from 'react';
import { Link } from 'react-router-dom';
import { CarFront, Compass, LayoutGrid, Ticket } from 'lucide-react';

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
  { id: 'seats', label: 'Book Shared Seats', shortLabel: 'Shared Seats', to: '/book/seats', icon: Ticket },
  {
    id: 'private',
    label: 'Hire Private Vehicle',
    shortLabel: 'Private Vehicle',
    to: '/book/private',
    icon: CarFront,
  },
  { id: 'package', label: 'Tour Packages', shortLabel: 'Packages', to: '/book/package', icon: Compass },
  { id: 'hub', label: 'All Options', shortLabel: 'Compare', to: '/book', icon: LayoutGrid },
];

export const BookingModeHeader: React.FC<BookingModeHeaderProps> = ({
  activeMode,
  title,
  subtitle,
}) => {
  return (
    <div className="border-b border-[#101C35]/10 bg-white">
      <div className="safe-container py-6 sm:py-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="max-w-2xl">
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#138A64]">
              Suranna Travels • Reservation Desk
            </span>
            <h1 className="mt-1 font-editorial text-2xl sm:text-4xl text-[#101C35] leading-tight">
              {title}
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-[#687386]">{subtitle}</p>
          </div>

          <nav
            aria-label="Booking modes"
            className="flex flex-wrap sm:flex-nowrap gap-1.5 rounded-2xl bg-[#FAFAF7] p-1.5 border border-[#101C35]/10 self-start lg:self-auto shrink-0"
          >
            {MODE_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeMode === tab.id;
              return (
                <Link
                  key={tab.id}
                  to={tab.to}
                  className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-3 sm:px-3.5 py-2 text-xs font-bold whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-[#101C35] text-white shadow-xs'
                      : 'text-[#687386] hover:bg-white hover:text-[#101C35]'
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 shrink-0 ${isActive ? 'text-[#138A64]' : ''}`} />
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
