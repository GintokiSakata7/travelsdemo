import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { BUSINESS_CONFIG } from '../../config/business';
import { buildWhatsAppUrl } from '../../utils/formatters';

export const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [routeInterest, setRouteInterest] = useState('Tirupati / Sabarimala');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setError('Please provide your name and mobile number.');
      return;
    }
    setError(null);
    setSubmitted(true);
  };

  const whatsappHref = buildWhatsAppUrl(
    BUSINESS_CONFIG.contact.whatsappNumber,
    `Hello ${BUSINESS_CONFIG.brand.name}, I would like to enquire about ${routeInterest}. Name: ${name || 'Guest'}`
  );

  return (
    <div className="bg-[#FAFAF7] pb-20">
      <section className="bg-[#101C35] text-white py-14 sm:py-20">
        <div className="safe-container">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#D6AC60]">
            Booking Desk & Travel Support
          </span>
          <h1 className="mt-2 font-editorial text-4xl sm:text-5xl">
            Let’s Plan Your Next Road Journey.
          </h1>
          <p className="mt-3 max-w-2xl text-sm sm:text-base text-white/80">
            Contact placeholders shown below are configurable in our central business settings file.
            Reach out via WhatsApp or submit a simulated enquiry below.
          </p>
        </div>
      </section>

      <section className="safe-container mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Contact Details */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl border border-[#101C35]/12 bg-white p-6 sm:p-7 space-y-5">
            <h2 className="font-editorial text-2xl text-[#101C35]">Dispatch & Enquiry Channels</h2>

            <div className="space-y-4 text-sm">
              <a
                href={BUSINESS_CONFIG.contact.phoneHref}
                className="flex items-start gap-3.5 rounded-xl border border-[#101C35]/10 bg-[#FAFAF7] p-4 hover:border-[#138A64]"
              >
                <Phone className="h-5 w-5 text-[#138A64] shrink-0 mt-0.5" />
                <div>
                  <span className="block text-xs font-bold uppercase text-[#687386]">
                    Phone (Configurable Placeholder)
                  </span>
                  <span className="font-bold text-[#101C35]">
                    {BUSINESS_CONFIG.contact.phoneDisplay}
                  </span>
                </div>
              </a>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="flex items-start gap-3.5 rounded-xl border border-[#138A64]/25 bg-[#E9F5EF] p-4 hover:bg-[#138A64]/15"
              >
                <MessageCircle className="h-5 w-5 text-[#138A64] shrink-0 mt-0.5" />
                <div>
                  <span className="block text-xs font-bold uppercase text-[#0E6F50]">
                    WhatsApp Enquiry
                  </span>
                  <span className="font-bold text-[#101C35]">
                    {BUSINESS_CONFIG.contact.whatsappDisplay}
                  </span>
                </div>
              </a>

              <div className="flex items-start gap-3.5 rounded-xl border border-[#101C35]/10 bg-[#FAFAF7] p-4">
                <Mail className="h-5 w-5 text-[#138A64] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <span className="block text-xs font-bold uppercase text-[#687386]">Email</span>
                  <span className="font-bold text-[#101C35] break-all">
                    {BUSINESS_CONFIG.contact.email}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-xl border border-[#101C35]/10 bg-[#FAFAF7] p-4">
                <MapPin className="h-5 w-5 text-[#138A64] shrink-0 mt-0.5" />
                <div>
                  <span className="block text-xs font-bold uppercase text-[#687386]">
                    Dispatch Hub
                  </span>
                  <span className="font-semibold text-[#101C35]">
                    {BUSINESS_CONFIG.contact.officeAddress}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-xl border border-[#101C35]/10 bg-[#FAFAF7] p-4">
                <Clock className="h-5 w-5 text-[#D6AC60] shrink-0 mt-0.5" />
                <div>
                  <span className="block text-xs font-bold uppercase text-[#687386]">
                    Desk Hours
                  </span>
                  <span className="font-semibold text-[#101C35]">
                    {BUSINESS_CONFIG.contact.operatingHours}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Simulated Enquiry Form */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-[#101C35]/12 bg-white p-6 sm:p-8">
            <h2 className="font-editorial text-2xl sm:text-3xl text-[#101C35]">
              Send a Travel Enquiry (Demo)
            </h2>
            <p className="mt-1 text-sm text-[#687386]">
              Prefer a ready estimate first?{' '}
              <Link to="/book" className="font-bold text-[#138A64] underline">
                Open the Fare Calculator & Booking Flow
              </Link>
              .
            </p>

            {submitted ? (
              <div className="mt-6 rounded-xl border border-[#138A64]/25 bg-[#E9F5EF] p-6 space-y-3">
                <div className="flex items-center gap-2 text-[#0E6F50] font-bold">
                  <CheckCircle2 className="h-5 w-5" />
                  <span>Demo Enquiry Recorded</span>
                </div>
                <p className="text-sm text-[#101C35]">
                  Thank you, <strong>{name}</strong>. This frontend demonstration captured your
                  enquiry for <strong>{routeInterest}</strong>. No external message or email was
                  transmitted.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#138A64] px-5 text-xs font-bold text-white"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Open Pre-filled WhatsApp Link</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setMessage('');
                    }}
                    className="inline-flex min-h-[44px] items-center rounded-xl border border-[#101C35]/15 bg-white px-4 text-xs font-semibold text-[#101C35] cursor-pointer"
                  >
                    Send Another Enquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1.5"
                    >
                      Your Name *
                    </label>
                    <input
                      id="contact-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full name"
                      className="h-12 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] px-3.5 text-sm focus:border-[#138A64] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1.5"
                    >
                      Mobile Number *
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98..."
                      className="h-12 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] px-3.5 text-sm focus:border-[#138A64] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-route"
                    className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1.5"
                  >
                    Package or Vehicle Interest
                  </label>
                  <select
                    id="contact-route"
                    value={routeInterest}
                    onChange={(e) => setRouteInterest(e.target.value)}
                    className="h-12 w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] px-3.5 text-sm focus:border-[#138A64] focus:bg-white focus:outline-none"
                  >
                    <option value="Tirupati / Sabarimala">
                      Tirupati / Sabarimala (Indicative ₹3,999+)
                    </option>
                    <option value="Goa / Araku">Goa / Araku (Indicative ₹4,999+)</option>
                    <option value="Toyota Innova Crysta Charter">
                      Toyota Innova Crysta (₹18/km)
                    </option>
                    <option value="17-Seater Traveller Charter">
                      17-Seater Traveller (₹26/km)
                    </option>
                    <option value="Custom Outstation Route">Custom Outstation Route</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1.5"
                  >
                    Trip Notes
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Preferred travel dates, pickup point, passenger count..."
                    className="w-full rounded-xl border border-[#101C35]/15 bg-[#FAFAF7] p-3.5 text-sm focus:border-[#138A64] focus:bg-white focus:outline-none"
                  />
                </div>

                {error && <p className="text-xs font-semibold text-red-600">{error}</p>}

                <button
                  type="submit"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#138A64] px-6 text-sm font-bold text-white hover:bg-[#0E6F50] cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                  <span>Submit Demo Enquiry</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
