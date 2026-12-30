import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  LayoutDashboard,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { BUSINESS_CONFIG } from '../../config/business';
import { buildWhatsAppUrl } from '../../utils/formatters';
import { BrandMark } from '../common/BrandMark';

const CURRENT_YEAR = new Date().getFullYear();

export const Footer: React.FC = () => {
  const whatsappHref = buildWhatsAppUrl(
    BUSINESS_CONFIG.contact.whatsappNumber,
    `Hello ${BUSINESS_CONFIG.brand.name}, I would like to enquire about vehicle availability and trip packages.`
  );

  const configuredSocials = BUSINESS_CONFIG.contact.socialLinks.filter((s) => s.url.trim() !== '');

  return (
    <footer className="bg-[#101C35] text-white">
      {/* Strong Closing CTA Band */}
      <div className="border-b border-white/10 bg-[#18294A]">
        <div className="safe-container py-12 sm:py-16 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-[#D6AC60]">
              Ready When You Are
            </span>
            <h2 className="mt-2 font-editorial text-3xl sm:text-4xl lg:text-5xl tracking-tight text-white">
              Your Next Journey Is Just a Booking Away.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-white/75">
              Book seats on a scheduled departure, request a tailored private vehicle quote, or
              explore curated pilgrimage and coastal destination options.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <Link
              to="/book"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-[#138A64] px-6 py-3 text-sm font-bold text-white hover:bg-[#0E6F50] transition-colors"
            >
              <span>Book Your Ride</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/20 transition-colors"
            >
              <MessageCircle className="h-4 w-4 text-[#D6AC60]" />
              <span>WhatsApp Enquiry</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Footer Grid */}
      <div className="safe-container py-12 sm:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand column */}
          <div className="space-y-4">
            <BrandMark variant="light" subtitle="Premium Road Travel & Group Charters" />
            <p className="text-sm leading-relaxed text-white/70">
              Organized outstation vehicle rentals, family pilgrimage journeys, and group tour
              coordination with transparent indicative pricing.
            </p>
            <p className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/70">
              {BUSINESS_CONFIG.brand.demoNotice}
            </p>
          </div>

          {/* Quick Navigation */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#D6AC60]">
              Quick Navigation
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/" className="text-white/75 hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/fleet" className="text-white/75 hover:text-white transition-colors">
                  Our Fleet
                </Link>
              </li>
              <li>
                <Link to="/packages" className="text-white/75 hover:text-white transition-colors">
                  Tour Packages
                </Link>
              </li>
              <li>
                <Link to="/book/seats" className="text-white/75 hover:text-white transition-colors">
                  Book Shared Seats
                </Link>
              </li>
              <li>
                <Link to="/book/private" className="text-white/75 hover:text-white transition-colors">
                  Private Vehicle Quote
                </Link>
              </li>
              <li>
                <Link to="/book" className="text-white/75 hover:text-white transition-colors">
                  Booking Options Hub
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-white/75 hover:text-white transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 font-semibold text-[#E9F5EF] hover:text-[#D6AC60] transition-colors"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  <span>Operations Admin Demo</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Service Corridors */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#D6AC60]">
              Service Information
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              {BUSINESS_CONFIG.contact.serviceRegions.map((region) => (
                <li key={region} className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 shrink-0 text-[#138A64] mt-0.5" />
                  <span>{region}</span>
                </li>
              ))}
              <li className="flex items-start gap-2 pt-1 text-xs text-white/60">
                <Clock className="h-4 w-4 shrink-0 text-[#D6AC60] mt-0.5" />
                <span>{BUSINESS_CONFIG.contact.operatingHours}</span>
              </li>
            </ul>
          </div>

          {/* Contact Column */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#D6AC60]">
              Booking & Support Desk
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <a
                  href={BUSINESS_CONFIG.contact.phoneHref}
                  className="flex items-center gap-2.5 text-white/80 hover:text-white"
                >
                  <Phone className="h-4 w-4 text-[#138A64]" />
                  <span>{BUSINESS_CONFIG.contact.phoneDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2.5 text-white/80 hover:text-white"
                >
                  <MessageCircle className="h-4 w-4 text-[#138A64]" />
                  <span>{BUSINESS_CONFIG.contact.whatsappDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${BUSINESS_CONFIG.contact.email}`}
                  className="flex items-center gap-2.5 text-white/80 hover:text-white break-all"
                >
                  <Mail className="h-4 w-4 text-[#138A64] shrink-0" />
                  <span>{BUSINESS_CONFIG.contact.email}</span>
                </a>
              </li>
              <li className="text-xs text-white/60 pt-1">
                {BUSINESS_CONFIG.contact.officeAddress}
              </li>
            </ul>

            {configuredSocials.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-3">
                {configuredSocials.map((s) => (
                  <a
                    key={s.label}
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-md border border-white/15 px-3 py-1.5 text-xs font-medium text-white/80 hover:bg-white/10"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-white/55">
          <p>
            © {CURRENT_YEAR} {BUSINESS_CONFIG.brand.copyrightHolder}. All demo rate
            card values and placeholders configurable via business config.
          </p>
          <p>Client Experience Demo Crafted by Majin Studios</p>
        </div>
      </div>
    </footer>
  );
};
