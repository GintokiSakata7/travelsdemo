import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X, ArrowRight, LayoutDashboard, MessageCircle, Phone } from 'lucide-react';
import { BUSINESS_CONFIG } from '../../config/business';
import { buildWhatsAppUrl } from '../../utils/formatters';
import { BrandMark } from '../common/BrandMark';

interface NavbarProps {
  transparentOverHero?: boolean;
}

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Our Fleet', to: '/fleet' },
  { label: 'Tour Packages', to: '/packages' },
  { label: 'About', to: '/#about' },
  { label: 'Contact', to: '/contact' },
];

export const Navbar: React.FC<NavbarProps> = ({ transparentOverHero = false }) => {
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (drawerOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [drawerOpen]);

  const isTransparent = transparentOverHero && !scrolled && !drawerOpen;

  const handleAboutClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setDrawerOpen(false);
    if (location.pathname === '/') {
      const el = document.getElementById('about');
      el?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/#about');
    }
  };

  const whatsappHref = buildWhatsAppUrl(
    BUSINESS_CONFIG.contact.whatsappNumber,
    `Hello ${BUSINESS_CONFIG.brand.name}, I would like to enquire about booking a vehicle.`
  );

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          isTransparent
            ? 'bg-gradient-to-b from-[#0A1224]/70 via-[#0A1224]/30 to-transparent text-white'
            : 'bg-[#FFFFFF]/95 backdrop-blur-md text-[#101C35] border-b border-[#101C35]/10 shadow-xs'
        }`}
      >
        <div className="safe-container flex h-16 sm:h-20 items-center justify-between gap-3">
          {/* Brand */}
          <Link to="/" aria-label={`${BUSINESS_CONFIG.brand.name} Home`} className="shrink-0">
            <span className="hidden sm:inline-flex">
              <BrandMark variant={isTransparent ? 'light' : 'dark'} />
            </span>
            <span className="inline-flex sm:hidden">
              <BrandMark variant={isTransparent ? 'light' : 'dark'} compact />
            </span>
          </Link>

          {/* Desktop Center Nav */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Primary Navigation">
            {NAV_ITEMS.map((item) =>
              item.to === '/#about' ? (
                <a
                  key={item.label}
                  href="/#about"
                  onClick={handleAboutClick}
                  className={`text-sm font-semibold transition-colors ${
                    isTransparent
                      ? 'text-white/90 hover:text-white'
                      : 'text-[#18294A]/80 hover:text-[#138A64]'
                  }`}
                >
                  {item.label}
                </a>
              ) : (
                <NavLink
                  key={item.label}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `text-sm font-semibold transition-colors relative py-1 ${
                      isTransparent
                        ? isActive
                          ? 'text-white after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-[#D6AC60]'
                          : 'text-white/85 hover:text-white'
                        : isActive
                        ? 'text-[#138A64] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-[#138A64]'
                        : 'text-[#18294A]/85 hover:text-[#138A64]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              )
            )}
          </nav>

          {/* Desktop Right CTA */}
          <div className="hidden lg:flex items-center gap-3">
            <Link
              to="/admin"
              className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                isTransparent
                  ? 'border border-white/25 bg-white/10 text-white hover:bg-white/20'
                  : 'border border-[#101C35]/15 bg-[#FAFAF7] text-[#18294A] hover:bg-[#E9F5EF] hover:text-[#138A64]'
              }`}
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              <span>Admin Demo</span>
            </Link>
            <Link
              to="/book"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#138A64] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#0E6F50] transition-colors"
            >
              <span>Book Your Ride</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Mobile Actions */}
          <div className="flex lg:hidden items-center gap-2 shrink-0">
            <Link
              to="/book"
              className="inline-flex min-h-[40px] items-center justify-center whitespace-nowrap rounded-lg bg-[#138A64] px-3 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#0E6F50]"
            >
              <span>Book Ride</span>
            </Link>
            <button
              type="button"
              onClick={() => setDrawerOpen((v) => !v)}
              aria-label={drawerOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={drawerOpen}
              className={`inline-flex h-11 w-11 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                isTransparent
                  ? 'border-white/25 bg-[#101C35]/40 text-white'
                  : 'border-[#101C35]/15 bg-white text-[#101C35]'
              }`}
            >
              {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-In Navigation Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 z-40 bg-[#0A1224]/60 backdrop-blur-xs lg:hidden"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="fixed top-0 right-0 bottom-0 z-50 flex w-[86%] max-w-sm flex-col bg-white shadow-2xl lg:hidden"
              aria-label="Mobile Navigation Drawer"
            >
              <div className="flex h-16 items-center justify-between border-b border-[#101C35]/10 px-5">
                <BrandMark compact />
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close navigation drawer"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#101C35]/10 text-[#101C35] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-6 space-y-2">
                {NAV_ITEMS.map((item) =>
                  item.to === '/#about' ? (
                    <a
                      key={item.label}
                      href="/#about"
                      onClick={handleAboutClick}
                      className="flex min-h-[48px] items-center justify-between rounded-lg px-4 text-base font-semibold text-[#101C35] hover:bg-[#FAFAF7]"
                    >
                      <span>{item.label}</span>
                      <ArrowRight className="h-4 w-4 text-[#687386]" />
                    </a>
                  ) : (
                    <NavLink
                      key={item.label}
                      to={item.to}
                      end={item.to === '/'}
                      onClick={() => setDrawerOpen(false)}
                      className={({ isActive }) =>
                        `flex min-h-[48px] items-center justify-between rounded-lg px-4 text-base font-semibold transition-colors ${
                          isActive
                            ? 'bg-[#E9F5EF] text-[#138A64]'
                            : 'text-[#101C35] hover:bg-[#FAFAF7]'
                        }`
                      }
                    >
                      <span>{item.label}</span>
                      <ArrowRight className="h-4 w-4 opacity-50" />
                    </NavLink>
                  )
                )}

                <div className="my-4 border-t border-[#101C35]/10 pt-4">
                  <Link
                    to="/admin"
                    onClick={() => setDrawerOpen(false)}
                    className="flex min-h-[48px] items-center justify-between rounded-lg border border-[#101C35]/15 bg-[#FAFAF7] px-4 text-sm font-semibold text-[#18294A]"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <LayoutDashboard className="h-4 w-4 text-[#138A64]" />
                      Operations Admin Demo
                    </span>
                    <ArrowRight className="h-4 w-4 text-[#687386]" />
                  </Link>
                </div>
              </div>

              <div className="border-t border-[#101C35]/10 bg-[#FAFAF7] p-5 space-y-3">
                <Link
                  to="/book"
                  onClick={() => setDrawerOpen(false)}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#138A64] px-4 text-sm font-bold text-white shadow-sm hover:bg-[#0E6F50]"
                >
                  <span>Book Your Ride</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href={BUSINESS_CONFIG.contact.phoneHref}
                    className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-[#101C35]/15 bg-white text-xs font-semibold text-[#101C35]"
                  >
                    <Phone className="h-3.5 w-3.5 text-[#138A64]" />
                    <span>Call Desk</span>
                  </a>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-[#138A64]/30 bg-[#E9F5EF] text-xs font-semibold text-[#0E6F50]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
