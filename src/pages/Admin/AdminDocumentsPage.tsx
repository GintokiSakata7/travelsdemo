import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check,
  CheckCheck,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  MessageCircle,
  Play,
  Receipt,
  RotateCcw,
  ShieldAlert,
  StepForward,
} from 'lucide-react';
import { useAppState } from '../../context/AppContext';
import type { DocumentKind } from '../../utils/documentGenerator';
import {
  formatDisplayDate,
  formatDisplayTime,
  formatINR,
} from '../../utils/formatters';
import { DocumentPreviewModal } from '../../components/common/DocumentPreviewModal';

const AUTOMATION_STEPS = [
  {
    id: 1,
    title: 'Customer completes demo booking',
    detail: 'Route, date, vehicle selection, and guest contact recorded locally.',
  },
  {
    id: 2,
    title: 'Booking confirmation is prepared',
    detail: 'Unique booking reference and confirmation sheet generated in browser.',
  },
  {
    id: 3,
    title: 'Itinerary document is generated',
    detail: 'Sample pickup and travel milestone PDF prepared for guest sharing.',
  },
  {
    id: 4,
    title: 'Advance payment receipt is generated',
    detail: 'Simulated ₹2,000 advance and remaining balance receipt prepared.',
  },
  {
    id: 5,
    title: 'Driver assignment is recorded',
    detail: 'Dispatch links fleet unit & driver profile to trip schedule.',
  },
  {
    id: 6,
    title: 'Driver trip sheet is generated',
    detail: 'Printable dispatch slip created with pickup window and guest notes.',
  },
  {
    id: 7,
    title: 'Customer notification preview appears',
    detail: 'Simulated WhatsApp summary card displays all attached documents.',
  },
];

export const AdminDocumentsPage: React.FC = () => {
  const { bookings, vehicleCategories, fleetUnits, drivers, trips } = useAppState();
  const [selectedBookingId, setSelectedBookingId] = useState<string>(bookings[0]?.id || '');
  const [docModal, setDocModal] = useState<{ kind: DocumentKind; bookingId: string } | null>(null);

  // WhatsApp automation sequence state
  const [revealedSteps, setRevealedSteps] = useState<number>(3);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isTyping, setIsTyping] = useState<boolean>(false);

  const selectedBooking = useMemo(
    () => bookings.find((b) => b.id === selectedBookingId) || bookings[0],
    [bookings, selectedBookingId]
  );

  useEffect(() => {
    if (!isPlaying) return;

    const timer = setTimeout(() => {
      setIsTyping(false);
      setRevealedSteps((prev) => {
        const next = Math.min(AUTOMATION_STEPS.length, prev + 1);
        if (next >= AUTOMATION_STEPS.length) {
          setIsPlaying(false);
        }
        return next;
      });
    }, 1050);

    return () => clearTimeout(timer);
  }, [isPlaying, revealedSteps]);

  const vehicleName =
    vehicleCategories.find((v) => v.id === selectedBooking?.vehicleCategoryId)?.name ||
    'Selected Vehicle';
  const assignedUnit = fleetUnits.find((u) => u.id === selectedBooking?.assignedFleetUnitId);
  const assignedDriver = drivers.find((d) => d.id === selectedBooking?.assignedDriverId);
  const pairedTrip = trips.find((t) => t.id === selectedBooking?.tripId);

  const handlePlayFromStart = () => {
    setRevealedSteps(1);
    setIsTyping(true);
    setIsPlaying(true);
  };

  const handleStepNext = () => {
    setIsPlaying(false);
    setIsTyping(false);
    setRevealedSteps((prev) => (prev >= AUTOMATION_STEPS.length ? 1 : prev + 1));
  };

  const modalBooking = docModal
    ? bookings.find((b) => b.id === docModal.bookingId) || selectedBooking
    : undefined;

  return (
    <div className="space-y-8">
      {/* Header & Record Selector */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl text-[#101C35]">
            Documents Center & WhatsApp Automation Demo
          </h1>
          <p className="text-xs text-[#687386] mt-0.5">
            Generate browser-side PDFs and preview the simulated WhatsApp guest coordination
            sequence.
          </p>
        </div>

        <div className="w-full lg:w-80">
          <label
            htmlFor="doc-booking-select"
            className="block text-[11px] font-bold uppercase tracking-wider text-[#687386] mb-1"
          >
            Select Booking Record
          </label>
          <select
            id="doc-booking-select"
            value={selectedBooking?.id || ''}
            onChange={(e) => setSelectedBookingId(e.target.value)}
            className="h-11 w-full rounded-xl border border-[#101C35]/15 bg-white px-3 text-xs font-bold text-[#101C35]"
          >
            {bookings.map((b) => (
              <option key={b.id} value={b.id}>
                {b.reference} — {b.customerName} ({b.pickup} → {b.destination})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Browser-Generated Document Center */}
      {selectedBooking && (
        <section className="rounded-2xl border border-[#101C35]/12 bg-white p-5 sm:p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#101C35]/10 pb-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#138A64]">
                Browser-Side Document Suite
              </span>
              <h2 className="text-base font-bold text-[#101C35]">
                Files for {selectedBooking.reference} ({selectedBooking.pickup} →{' '}
                {selectedBooking.destination})
              </h2>
            </div>
            <span className="text-xs text-[#687386]">
              Click any card to preview, print, or download a real PDF
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {[
              {
                kind: 'confirmation' as const,
                icon: FileCheck2,
                title: 'Booking Confirmation',
                sub: 'Summary, guest details & advance log',
              },
              {
                kind: 'itinerary' as const,
                icon: FileText,
                title: 'Sample Itinerary',
                sub: 'Route schedule & pickup milestones',
              },
              {
                kind: 'receipt' as const,
                icon: Receipt,
                title: 'Sample Payment Receipt',
                sub: `Advance ${formatINR(selectedBooking.advanceAmount)} (${selectedBooking.paymentStatus})`,
              },
              {
                kind: 'trip-sheet' as const,
                icon: FileSpreadsheet,
                title: 'Driver Trip Sheet',
                sub: assignedDriver
                  ? `Driver: ${assignedDriver.name}`
                  : 'Dispatch slip (pending driver)',
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <button
                  key={card.kind}
                  type="button"
                  onClick={() => setDocModal({ kind: card.kind, bookingId: selectedBooking.id })}
                  className="flex flex-col items-start justify-between gap-4 rounded-xl border border-[#101C35]/12 bg-[#FAFAF7] p-4 text-left hover:border-[#138A64] hover:bg-white transition-all cursor-pointer"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#101C35] text-[#D6AC60]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#101C35]">{card.title}</p>
                    <p className="text-xs text-[#687386] mt-0.5">{card.sub}</p>
                  </div>
                  <span className="text-xs font-bold text-[#138A64]">
                    Preview / Download PDF →
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* WHATSAPP AUTOMATION DEMONSTRATION (2-Column Interactive Simulator) */}
      <section className="rounded-2xl border border-[#101C35]/12 bg-white overflow-hidden shadow-sm">
        <div className="border-b border-[#101C35]/10 bg-[#101C35] px-5 py-4 sm:px-6 text-white flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#D6AC60]">
              <MessageCircle className="h-3.5 w-3.5" />
              Simulated WhatsApp Coordination Walkthrough
            </span>
            <h2 className="text-lg font-bold mt-0.5">
              Automated Guest & Dispatch Experience (Frontend Simulation)
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePlayFromStart}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#138A64] px-3.5 text-xs font-bold text-white hover:bg-[#0E6F50] cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" />
              <span>Run Full Sequence</span>
            </button>
            <button
              type="button"
              onClick={handleStepNext}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3 text-xs font-semibold text-white hover:bg-white/20 cursor-pointer"
            >
              <StepForward className="h-3.5 w-3.5" />
              <span>Next Step</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setIsTyping(false);
                setRevealedSteps(1);
              }}
              aria-label="Reset automation walkthrough"
              className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-lg border border-white/20 text-white/80 hover:bg-white/10 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 border-b border-[#138A64]/20 bg-[#E9F5EF] px-5 py-2.5 text-xs text-[#0E6F50]">
          <ShieldAlert className="h-4 w-4 shrink-0" />
          <span>
            <strong>Simulation Notice:</strong> No messages are transmitted via the WhatsApp
            Business API. This demonstrates how the automated customer journey looks for{' '}
            <strong>{selectedBooking?.reference}</strong>.
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* LEFT SIDE: Automation Event Timeline */}
          <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-[#101C35]/10 p-5 sm:p-6 bg-[#FAFAF7]">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#687386] mb-4">
              Automation Event Timeline
            </h3>
            <ol className="space-y-3">
              {AUTOMATION_STEPS.map((st) => {
                const done = revealedSteps >= st.id;
                const current = revealedSteps === st.id;
                return (
                  <li
                    key={st.id}
                    onClick={() => {
                      setIsPlaying(false);
                      setIsTyping(false);
                      setRevealedSteps(st.id);
                    }}
                    className={`flex items-start gap-3 rounded-xl border p-3 transition-all cursor-pointer ${
                      done
                        ? 'border-[#138A64]/35 bg-white shadow-2xs'
                        : 'border-[#101C35]/10 bg-white/40 opacity-60'
                    }`}
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold mt-0.5 ${
                        done
                          ? 'bg-[#138A64] text-white'
                          : 'bg-[#101C35]/10 text-[#687386]'
                      }`}
                    >
                      {done ? <Check className="h-3.5 w-3.5" /> : st.id}
                    </span>
                    <div>
                      <p
                        className={`text-xs font-bold ${
                          current ? 'text-[#138A64]' : 'text-[#101C35]'
                        }`}
                      >
                        {st.id}. {st.title}
                      </p>
                      <p className="text-[11px] text-[#687386] mt-0.5">{st.detail}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* RIGHT SIDE: WhatsApp Conversation Mockup */}
          <div className="lg:col-span-7 p-4 sm:p-6 bg-[#EFEAE2] flex flex-col justify-between min-h-[520px]">
            {/* Phone-like Header */}
            <div className="rounded-t-2xl bg-[#075E54] text-white px-4 py-3 flex items-center justify-between shadow-xs">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#138A64] font-bold text-xs">
                  ST
                </div>
                <div>
                  <p className="text-sm font-bold leading-tight">Suranna Travels (Demo Preview)</p>
                  <p className="text-[11px] text-white/80">
                    {isTyping ? 'typing...' : 'Simulated automated notifications'}
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase">
                Mockup
              </span>
            </div>

            {/* Message Thread */}
            <div className="flex-1 bg-[#E5DDD5] p-4 space-y-3 overflow-y-auto max-h-[460px]">
              <AnimatePresence>
                {revealedSteps >= 1 && selectedBooking && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="max-w-[88%] rounded-xl rounded-tl-none bg-white p-3.5 text-xs text-[#101C35] shadow-2xs"
                  >
                    <p className="font-bold text-[#075E54]">Suranna Travels</p>
                    <p className="mt-1 leading-relaxed">
                      Hello <strong>{selectedBooking.customerName}</strong>! Your travel booking (
                      <strong>{selectedBooking.reference}</strong>) has been recorded.
                    </p>
                    <p className="mt-1 text-[11px] text-[#687386]">
                      {selectedBooking.pickup} → {selectedBooking.destination} •{' '}
                      {formatDisplayDate(selectedBooking.travelDate)} at{' '}
                      {formatDisplayTime(selectedBooking.pickupTime)}
                    </p>
                    <span className="mt-1.5 flex items-center justify-end gap-1 text-[10px] text-[#687386]">
                      10:02 AM <CheckCheck className="h-3 w-3 text-[#34B7F1]" />
                    </span>
                  </motion.div>
                )}

                {revealedSteps >= 2 && selectedBooking && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="max-w-[88%] rounded-xl rounded-tl-none bg-white p-3.5 text-xs text-[#101C35] shadow-2xs space-y-2"
                  >
                    <p>Your journey details and booking confirmation are ready.</p>
                    <button
                      type="button"
                      onClick={() =>
                        setDocModal({ kind: 'confirmation', bookingId: selectedBooking.id })
                      }
                      className="flex w-full items-center gap-2.5 rounded-lg border border-[#101C35]/10 bg-[#FAFAF7] p-2.5 text-left hover:bg-[#E9F5EF] cursor-pointer"
                    >
                      <FileCheck2 className="h-5 w-5 text-[#138A64] shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="font-bold truncate">
                          {selectedBooking.reference}-confirmation.pdf
                        </p>
                        <p className="text-[10px] text-[#687386]">Booking Confirmation (Demo)</p>
                      </div>
                    </button>
                  </motion.div>
                )}

                {revealedSteps >= 3 && selectedBooking && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="max-w-[88%] rounded-xl rounded-tl-none bg-white p-3.5 text-xs text-[#101C35] shadow-2xs space-y-2"
                  >
                    <p>Here is your sample journey itinerary document for quick reference:</p>
                    <button
                      type="button"
                      onClick={() =>
                        setDocModal({ kind: 'itinerary', bookingId: selectedBooking.id })
                      }
                      className="flex w-full items-center gap-2.5 rounded-lg border border-[#101C35]/10 bg-[#FAFAF7] p-2.5 text-left hover:bg-[#E9F5EF] cursor-pointer"
                    >
                      <FileText className="h-5 w-5 text-[#101C35] shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="font-bold truncate">
                          {selectedBooking.reference}-itinerary.pdf
                        </p>
                        <p className="text-[10px] text-[#687386]">Sample Itinerary Document</p>
                      </div>
                    </button>
                  </motion.div>
                )}

                {revealedSteps >= 4 && selectedBooking && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="max-w-[88%] rounded-xl rounded-tl-none bg-white p-3.5 text-xs text-[#101C35] shadow-2xs space-y-2"
                  >
                    <p>
                      Advance receipt logged ({formatINR(selectedBooking.advanceAmount)} —{' '}
                      {selectedBooking.paymentStatus}).
                    </p>
                    <button
                      type="button"
                      onClick={() => setDocModal({ kind: 'receipt', bookingId: selectedBooking.id })}
                      className="flex w-full items-center gap-2.5 rounded-lg border border-[#101C35]/10 bg-[#FAFAF7] p-2.5 text-left hover:bg-[#E9F5EF] cursor-pointer"
                    >
                      <Receipt className="h-5 w-5 text-[#138A64] shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="font-bold truncate">
                          {selectedBooking.reference}-receipt.pdf
                        </p>
                        <p className="text-[10px] text-[#687386]">Sample Payment Receipt</p>
                      </div>
                    </button>
                  </motion.div>
                )}

                {revealedSteps >= 5 && selectedBooking && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="max-w-[88%] rounded-xl rounded-tl-none bg-white p-3.5 text-xs text-[#101C35] shadow-2xs"
                  >
                    <p className="font-bold text-[#075E54]">Dispatch Status</p>
                    <p className="mt-1 leading-relaxed">
                      {assignedDriver && assignedUnit
                        ? `Driver ${assignedDriver.name} (${assignedDriver.contactPlaceholder}) and ${assignedUnit.label} (${assignedUnit.unitCode}) have been assigned.`
                        : 'Your driver and vehicle details will appear here once assigned by our dispatch desk.'}
                    </p>
                  </motion.div>
                )}

                {revealedSteps >= 6 && selectedBooking && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="max-w-[88%] rounded-xl rounded-tl-none bg-white p-3.5 text-xs text-[#101C35] shadow-2xs space-y-2"
                  >
                    <p>Internal Driver Trip Sheet generated for dispatch coordination:</p>
                    <button
                      type="button"
                      onClick={() =>
                        setDocModal({ kind: 'trip-sheet', bookingId: selectedBooking.id })
                      }
                      className="flex w-full items-center gap-2.5 rounded-lg border border-[#101C35]/10 bg-[#FAFAF7] p-2.5 text-left hover:bg-[#E9F5EF] cursor-pointer"
                    >
                      <FileSpreadsheet className="h-5 w-5 text-[#101C35] shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="font-bold truncate">
                          {pairedTrip?.id || selectedBooking.reference}-trip-sheet.pdf
                        </p>
                        <p className="text-[10px] text-[#687386]">Driver Trip Sheet (Demo)</p>
                      </div>
                    </button>
                  </motion.div>
                )}

                {revealedSteps >= 7 && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="ml-auto max-w-[82%] rounded-xl rounded-tr-none bg-[#DCF8C6] p-3 text-xs text-[#101C35] shadow-2xs"
                  >
                    <p>Thank you! Everything is clear and ready for our trip.</p>
                    <span className="mt-1 flex items-center justify-end gap-1 text-[10px] text-[#687386]">
                      10:03 AM <CheckCheck className="h-3 w-3 text-[#34B7F1]" />
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>

              {isTyping && (
                <div className="inline-flex items-center gap-1 rounded-xl bg-white px-3.5 py-2.5 text-xs text-[#687386] shadow-2xs">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#687386] animate-bounce" />
                  <span className="h-1.5 w-1.5 rounded-full bg-[#687386] animate-bounce [animation-delay:150ms]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-[#687386] animate-bounce [animation-delay:300ms]" />
                </div>
              )}
            </div>

            <div className="rounded-b-2xl bg-[#F0F0F0] px-4 py-2.5 text-[11px] text-[#687386] flex items-center justify-between">
              <span>Simulated preview — interactive attachment cards open real browser PDFs</span>
              <span className="font-bold text-[#075E54]">
                Step {revealedSteps}/{AUTOMATION_STEPS.length}
              </span>
            </div>
          </div>
        </div>
      </section>

      {docModal && modalBooking && (
        <DocumentPreviewModal
          open={true}
          onClose={() => setDocModal(null)}
          kind={docModal.kind}
          booking={modalBooking}
          vehicleName={vehicleName}
          fleetUnit={assignedUnit}
          driver={assignedDriver}
          trip={pairedTrip}
        />
      )}
    </div>
  );
};
