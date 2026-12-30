import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  FileText,
  MessageCircle,
  Play,
  Receipt,
  Route,
  Truck,
} from 'lucide-react';
import { BUSINESS_CONFIG } from '../../config/business';
import { useAppState } from '../../hooks/useAppState';
import { DocumentPreviewModal } from '../../components/common/DocumentPreviewModal';
import type { DocumentKind } from '../../utils/documentGenerator';
import { buildWhatsAppUrl, formatDisplayDate, formatDisplayTime, formatINR } from '../../utils/formatters';

export const AdminDocumentsPage: React.FC = () => {
  const { bookings, departures, quotes, trips, fleetUnits, drivers, vehicleCategories } =
    useAppState();

  const [selectedBookingId, setSelectedBookingId] = useState<string>(bookings[0]?.id || '');
  const [previewKind, setPreviewKind] = useState<DocumentKind | null>(null);
  const [waStepIndex, setWaStepIndex] = useState<number>(4);

  const selectedBooking = useMemo(
    () => bookings.find((b) => b.id === selectedBookingId) || bookings[0] || null,
    [bookings, selectedBookingId]
  );

  const linkedDeparture = useMemo(
    () => departures.find((d) => d.id === selectedBooking?.departureId),
    [departures, selectedBooking]
  );

  const linkedQuote = useMemo(
    () => quotes.find((q) => q.id === selectedBooking?.quotationId),
    [quotes, selectedBooking]
  );

  const linkedTrip = useMemo(
    () => trips.find((t) => t.id === selectedBooking?.tripId),
    [trips, selectedBooking]
  );

  const linkedUnit = useMemo(
    () => fleetUnits.find((u) => u.id === selectedBooking?.assignedFleetUnitId),
    [fleetUnits, selectedBooking]
  );

  const linkedDriver = useMemo(
    () => drivers.find((d) => d.id === selectedBooking?.assignedDriverId),
    [drivers, selectedBooking]
  );

  const vehicleName = useMemo(() => {
    if (!selectedBooking) return 'Selected Category';
    const catId = selectedBooking.vehicleCategoryId || linkedDeparture?.vehicleCategoryId;
    return vehicleCategories.find((v) => v.id === catId)?.name || 'Category To Be Confirmed';
  }, [selectedBooking, linkedDeparture, vehicleCategories]);

  const simulationTimeline = useMemo(() => {
    if (!selectedBooking) return [];
    const isShared =
      selectedBooking.bookingType === 'shared-seat' ||
      selectedBooking.packageBookingMode === 'shared-departure';

    if (isShared) {
      return [
        {
          step: '1. Seat Reservation Recorded',
          preview: `Hello ${selectedBooking.customerName}, your demo reservation (${selectedBooking.reference}) for ${selectedBooking.reservedSeats || selectedBooking.passengers} seat(s) on ${selectedBooking.pickup} → ${selectedBooking.destination} is recorded.`,
        },
        {
          step: '2. Departure Schedule Attached',
          preview: `Departure ${linkedDeparture?.code || ''} · ${formatDisplayDate(selectedBooking.travelDate)} at ${formatDisplayTime(selectedBooking.pickupTime)}. Pickup: ${linkedDeparture?.pickupPoint || selectedBooking.pickup}.`,
        },
        {
          step: '3. Sample Receipt Prepared',
          preview: `Simulated advance status: ${selectedBooking.paymentStatus} (${formatINR(selectedBooking.amountCollectedDemo)}). Attached: Seat Confirmation & Sample Receipt PDF.`,
        },
        {
          step: '4. Departure Coach Notice',
          preview: linkedDeparture?.assignedFleetUnitId
            ? `Illustrative coach details for departure ${linkedDeparture.code} are ready in the portal.`
            : 'Departure coach & reporting details will update once scheduled.',
        },
      ];
    }

    return [
      {
        step: '1. Private / Package Enquiry Logged',
        preview: `Hello ${selectedBooking.customerName}, we have recorded your ${selectedBooking.bookingType} request (${selectedBooking.reference}) for ${selectedBooking.pickup} → ${selectedBooking.destination}.`,
      },
      {
        step: '2. Operator Itemized Quotation',
        preview: linkedQuote
          ? `Quotation ${linkedQuote.quoteRef} (${linkedQuote.status}) ${linkedQuote.grandTotal !== null ? `total ${formatINR(linkedQuote.grandTotal)}${linkedQuote.isProvisional ? ' [Provisional]' : ''}` : 'awaiting line-item amounts'}.`
          : 'Operator is preparing vehicle package and toll/permit inclusions.',
      },
      {
        step: '3. Confirmation & Receipt Preview',
        preview: `Booking status: ${selectedBooking.bookingStatus} · Advance simulation: ${selectedBooking.paymentStatus}.`,
      },
      {
        step: '4. Driver & Vehicle Trip Sheet',
        preview:
          linkedUnit && linkedDriver
            ? `Dispatched Unit: ${linkedUnit.label} · Driver: ${linkedDriver.name}. Driver Trip Sheet ready.`
            : 'Vehicle and driver assignment will appear here only after valid exclusive dispatch.',
      },
    ];
  }, [selectedBooking, linkedDeparture, linkedQuote, linkedUnit, linkedDriver]);

  const docCards = useMemo(() => {
    if (!selectedBooking) return [];
    const cards: { kind: DocumentKind; title: string; subtitle: string; icon: React.FC<{ className?: string }> }[] = [
      {
        kind: 'confirmation',
        title:
          selectedBooking.bookingType === 'shared-seat'
            ? 'Shared-Seat Confirmation PDF'
            : 'Booking Summary PDF',
        subtitle: 'Adapts automatically to seat count or private hire details',
        icon: FileCheck2,
      },
      {
        kind: 'itinerary',
        title: 'Journey Itinerary Document',
        subtitle: 'Stops, travel window, pickup notes & disclaimer',
        icon: Route,
      },
      {
        kind: 'receipt',
        title: 'Simulated Advance Receipt',
        subtitle: 'Reflects simulated advance without live transaction claims',
        icon: Receipt,
      },
    ];

    if (linkedQuote) {
      cards.push({
        kind: 'quote',
        title: `Itemized Quotation (${linkedQuote.quoteRef})`,
        subtitle: 'Includes line items, inclusions/actuals, and provisional mark',
        icon: FileText,
      });
    }

    if (selectedBooking.bookingType !== 'shared-seat') {
      cards.push({
        kind: 'trip-sheet',
        title: 'Driver Dispatch Trip Sheet',
        subtitle:
          linkedUnit && linkedDriver
            ? `Ready for ${linkedDriver.name}`
            : 'Shows Pending Dispatch until admin assigns vehicle & driver',
        icon: Truck,
      });
    }

    return cards;
  }, [selectedBooking, linkedQuote, linkedUnit, linkedDriver]);

  if (!selectedBooking) {
    return (
      <div className="rounded-xl border border-[#101C35]/12 bg-white p-8 text-center text-sm text-[#687386]">
        No bookings available to generate documents.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E9F5EF] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#0E6F50]">
            <FileText className="h-3.5 w-3.5" />
            Mode-Aware Browser PDF Suite &amp; Simulated WhatsApp Sequence
          </span>
          <h1 className="mt-2 font-editorial text-2xl sm:text-3xl text-[#101C35]">
            Documents &amp; Messaging Preview
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#687386]">
            Select any live or demo booking below to preview generated PDFs and step through how
            automated customer communications behave across shared-seat vs private hire workflows.
          </p>
        </div>
      </div>

      {/* Record Selector */}
      <div className="rounded-xl border border-[#101C35]/12 bg-white p-4">
        <label
          htmlFor="doc-booking-select"
          className="block text-xs font-bold uppercase tracking-wider text-[#687386] mb-1.5"
        >
          Active Record for Document Generation
        </label>
        <select
          id="doc-booking-select"
          value={selectedBooking.id}
          onChange={(e) => setSelectedBookingId(e.target.value)}
          className="h-11 w-full rounded-lg border border-[#101C35]/15 bg-[#FAFAF7] px-3 text-sm font-semibold text-[#101C35]"
        >
          {bookings.map((b) => (
            <option key={b.id} value={b.id}>
              {b.reference} [{b.bookingType}] — {b.customerName} ({b.pickup} → {b.destination}) [
              {b.bookingStatus}]
            </option>
          ))}
        </select>
      </div>

      {/* Document Suite Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {docCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.kind}
              className="rounded-xl border border-[#101C35]/12 bg-white p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#E9F5EF] text-[#138A64]">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="mt-3 text-sm font-bold text-[#101C35]">{card.title}</h2>
                <p className="mt-1 text-xs text-[#687386]">{card.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewKind(card.kind)}
                className="min-h-[40px] w-full rounded-lg bg-[#101C35] text-xs font-bold text-white hover:bg-[#18294A] cursor-pointer"
              >
                Preview &amp; Download PDF
              </button>
            </div>
          );
        })}
      </div>

      {/* Two-Column WhatsApp Automation Demonstration */}
      <div className="rounded-2xl border border-[#101C35]/15 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#101C35]/10 pb-4">
          <div>
            <h2 className="text-base font-bold text-[#101C35]">
              WhatsApp Workflow Simulation (Visual Frontend Demo Only)
            </h2>
            <p className="text-xs text-[#687386]">
              Demonstrates customer notification stages without calling any external messaging API.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setWaStepIndex(1)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#101C35]/15 px-3 text-xs font-semibold text-[#101C35] cursor-pointer"
            >
              <Play className="h-3.5 w-3.5 text-[#138A64]" />
              <span>Replay Sequence</span>
            </button>
            <a
              href={buildWhatsAppUrl(
                BUSINESS_CONFIG.contact.whatsappNumber,
                `Hello ${BUSINESS_CONFIG.brand.name}, following up on ${selectedBooking.bookingType} reference ${selectedBooking.reference} (${selectedBooking.pickup} to ${selectedBooking.destination}).`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#138A64] px-3 text-xs font-bold text-white hover:bg-[#0E6F50]"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>Open User WhatsApp Link</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>

        <div className="mt-5 grid gap-6 lg:grid-cols-12">
          {/* Left Column: Automation Stepper */}
          <div className="lg:col-span-5 space-y-2.5">
            {simulationTimeline.map((item, idx) => {
              const active = idx < waStepIndex;
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => setWaStepIndex(idx + 1)}
                  className={`w-full text-left rounded-xl border p-3.5 transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                    active
                      ? 'border-[#138A64]/40 bg-[#E9F5EF]/60 text-[#101C35]'
                      : 'border-[#101C35]/10 bg-[#FAFAF7] text-[#687386]'
                  }`}
                >
                  <span className="text-xs font-bold">{item.step}</span>
                  {active && <CheckCircle2 className="h-4 w-4 text-[#138A64] shrink-0" />}
                </button>
              );
            })}
          </div>

          {/* Right Column: Simulated WhatsApp Screen */}
          <div className="lg:col-span-7 rounded-2xl border border-[#101C35]/15 bg-[#EFEAE2] overflow-hidden flex flex-col">
            <div className="bg-[#075E54] text-white px-4 py-3 flex items-center justify-between text-xs">
              <div>
                <p className="font-bold">{BUSINESS_CONFIG.brand.name} — Simulated Feed</p>
                <p className="text-[10px] text-white/75">
                  Preview only · No live WhatsApp message sent
                </p>
              </div>
              <span className="rounded bg-white/15 px-2 py-0.5 text-[10px] font-bold">
                {selectedBooking.reference}
              </span>
            </div>

            <div className="p-4 space-y-3 min-h-[240px]">
              {simulationTimeline.slice(0, waStepIndex).map((item) => (
                <div
                  key={item.step}
                  className="max-w-[90%] rounded-xl rounded-tl-none bg-white p-3 shadow-xs text-xs text-[#101C35]"
                >
                  <p className="text-[10px] font-bold uppercase text-[#138A64] mb-1">
                    {item.step}
                  </p>
                  <p className="leading-relaxed">{item.preview}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {previewKind && (
        <DocumentPreviewModal
          open={true}
          onClose={() => setPreviewKind(null)}
          kind={previewKind}
          booking={selectedBooking}
          vehicleName={vehicleName}
          departure={linkedDeparture}
          quote={linkedQuote}
          trip={linkedTrip}
          fleetUnit={linkedUnit}
          driver={linkedDriver}
        />
      )}
    </div>
  );
};
