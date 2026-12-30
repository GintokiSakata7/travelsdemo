import React, { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { BUSINESS_CONFIG } from '../config/business';
import { buildWhatsAppUrl } from '../utils/formatters';
import { Footer } from '../components/navigation/Footer';
import { Navbar } from '../components/navigation/Navbar';

export const MainLayout: React.FC = () => {
  const location = useLocation();
  const prevPathRef = useRef<string>(location.pathname);
  const isHome = location.pathname === '/';

  useEffect(() => {
    const prevPath = prevPathRef.current;
    prevPathRef.current = location.pathname;

    if (location.hash === '#about') {
      setTimeout(() => {
        document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
      return;
    }

    // Preserve current scroll position when switching between /book* tabs so the page never yanks to the top
    const stayedWithinBookingFlow =
      prevPath.startsWith('/book') &&
      location.pathname.startsWith('/book') &&
      !location.pathname.startsWith('/booking/confirmation');

    if (!stayedWithinBookingFlow) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [location.pathname, location.hash]);

  const hasMobileStickyBar =
    location.pathname.startsWith('/fleet/') ||
    location.pathname.startsWith('/packages/') ||
    location.pathname.startsWith('/book');

  const whatsappHref = buildWhatsAppUrl(
    BUSINESS_CONFIG.contact.whatsappNumber,
    `Hello ${BUSINESS_CONFIG.brand.name}, I would like to enquire about booking a ride.`
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAF7] text-[#101C35]">
      <Navbar transparentOverHero={isHome} />
      <main className={`flex-1 ${isHome ? '' : 'pt-16 sm:pt-20'}`}>
        <Outlet />
      </main>
      <Footer />

      {/* Floating Mobile & Desktop WhatsApp Enquiry Action */}
      <a
        href={whatsappHref}
        target="_blank"
        rel="noreferrer"
        aria-label="Enquire on WhatsApp"
        title="Enquire on WhatsApp"
        className={`no-print fixed right-4 z-30 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#138A64] text-white shadow-lg ring-2 ring-white/85 hover:bg-[#0E6F50] transition-transform active:scale-95 ${
          hasMobileStickyBar ? 'bottom-20 lg:bottom-5' : 'bottom-5'
        }`}
      >
        <MessageCircle className="h-5 w-5 shrink-0" />
      </a>
    </div>
  );
};
