import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  FileText,
  MessageCircle,
  MessageSquareQuote,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { BUSINESS_CONFIG } from '../../config/business';
import { useAppState } from '../../hooks/useAppState';
import type { QuoteInclusionState, QuoteLineItem, QuoteRecord, QuoteStatus } from '../../types';
import { DocumentPreviewModal } from '../../components/common/DocumentPreviewModal';
import { buildWhatsAppUrl, formatDisplayDate, formatDisplayTime, formatINR } from '../../utils/formatters';
import { buildQuoteSummaryLabel, computeQuoteFinancials } from '../../utils/quoteHelpers';

const QUOTE_STATUS_OPTIONS: QuoteStatus[] = [
  'New Request',
  'Reviewing',
  'Quote Prepared',
  'Shared with Customer (Demo)',
  'Accepted (Demo)',
  'Declined',
  'Expired',
];

const INCLUSION_STATES: QuoteInclusionState[] = [
  'Included',
  'Separately Charged',
  'Payable at Actuals',
  'To Be Confirmed',
  'Not Applicable',
];

const STATUS_STYLE: Record<QuoteStatus, string> = {
  'New Request': 'bg-blue-50 text-blue-700',
  Reviewing: 'bg-amber-50 text-amber-800',
  'Quote Prepared': 'bg-[#E9F5EF] text-[#0E6F50]',
  'Shared with Customer (Demo)': 'bg-indigo-50 text-indigo-700',
  'Accepted (Demo)': 'bg-[#138A64] text-white',
  Declined: 'bg-red-50 text-red-700',
  Expired: 'bg-slate-100 text-slate-600',
};

export const AdminQuotesPage: React.FC = () => {
  const { quotes, bookings, vehicleCategories, updateQuote, acceptQuoteDemo } = useAppState();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [activeQuoteId, setActiveQuoteId] = useState<string | null>(null);
  const [docPreviewQuote, setDocPreviewQuote] = useState<QuoteRecord | null>(null);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  // Draft editor state for currently selected quote
  const [draftLines, setDraftLines] = useState<QuoteLineItem[]>([]);
  const [draftDiscount, setDraftDiscount] = useState<number>(0);
  const [draftTaxAmount, setDraftTaxAmount] = useState<number>(0);
  const [draftTaxLabel, setDraftTaxLabel] = useState<string>('Applicable Tax');
  const [draftStatus, setDraftStatus] = useState<QuoteStatus>('Reviewing');
  const [draftValidUntil, setDraftValidUntil] = useState<string>('');
  const [draftNotes, setDraftNotes] = useState<string>('');

  const filteredQuotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return quotes.filter((qt) => {
      if (statusFilter !== 'ALL' && qt.status !== statusFilter) return false;
      if (
        q &&
        !`${qt.quoteRef} ${qt.bookingReference} ${qt.customerName} ${qt.pickup} ${qt.destination}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [quotes, searchQuery, statusFilter]);

  const activeQuote = useMemo(
    () => quotes.find((q) => q.id === activeQuoteId) || null,
    [quotes, activeQuoteId]
  );

  const openQuoteBuilder = (qt: QuoteRecord) => {
    setActiveQuoteId(qt.id);
    setDraftLines(qt.lineItems.map((li) => ({ ...li })));
    setDraftDiscount(qt.discount);
    setDraftTaxAmount(qt.taxAmount);
    setDraftTaxLabel(qt.taxLabel || 'GST / Tax (If Applicable)');
    setDraftStatus(qt.status);
    setDraftValidUntil(qt.validUntil || '');
    setDraftNotes(qt.operatorNotes || '');
    setSaveFeedback(null);
  };

  const liveFinancials = useMemo(
    () => computeQuoteFinancials(draftLines, draftDiscount, draftTaxAmount),
    [draftLines, draftDiscount, draftTaxAmount]
  );

  const handleLineChange = (idx: number, patch: Partial<QuoteLineItem>) => {
    setDraftLines((prev) =>
      prev.map((item, i) => {
        if (i !== idx) return item;
        const next = { ...item, ...patch };
        if (patch.inclusionState && patch.inclusionState !== 'Separately Charged') {
          next.amount = null;
        }
        return next;
      })
    );
  };

  const handleAddCustomLine = () => {
    setDraftLines((prev) => [
      ...prev,
      {
        id: `qli-custom-${Date.now()}`,
        name: 'Additional Operator Charge',
        description: 'Custom itinerary or permit item',
        amount: 0,
        inclusionState: 'Separately Charged',
        optional: true,
        displayOrder: prev.length + 1,
      },
    ]);
  };

  const handleRemoveLine = (idx: number) => {
    setDraftLines((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSaveSnapshot = () => {
    if (!activeQuote) return;
    updateQuote(activeQuote.id, {
      lineItems: draftLines,
      discount: draftDiscount,
      taxAmount: draftTaxAmount,
      taxLabel: draftTaxLabel,
      status: draftStatus,
      validUntil: draftValidUntil || undefined,
      operatorNotes: draftNotes.trim() || undefined,
    });
    setSaveFeedback('Quotation snapshot saved locally and synced to booking state.');
  };

  const handleAcceptSimulation = () => {
    if (!activeQuote) return;
    const res = acceptQuoteDemo(activeQuote.id, true, {
      lineItems: draftLines,
      discount: draftDiscount,
      taxAmount: draftTaxAmount,
      taxLabel: draftTaxLabel,
      validUntil: draftValidUntil || undefined,
      operatorNotes: draftNotes.trim() || undefined,
    });
    if (res.ok) {
      setDraftStatus('Accepted (Demo)');
      setSaveFeedback(
        'Demo acceptance recorded! Booking moved to Trips & Dispatch for exclusive vehicle/driver assignment.'
      );
    } else {
      setSaveFeedback(res.error || 'Could not simulate acceptance yet.');
    }
  };

  const buildWhatsAppQuoteMessage = (qt: QuoteRecord) => {
    const fin = activeQuote?.id === qt.id ? liveFinancials : qt;
    const totalLine =
      fin.grandTotal !== null
        ? `Estimated Total: ${formatINR(fin.grandTotal)}${fin.isProvisional ? ' (Provisional)' : ''}`
        : 'Pricing pending operator confirmation';
    return `Hello ${qt.customerName}, here is your ${BUSINESS_CONFIG.brand.name} illustrative quotation (${qt.quoteRef}) for ${qt.pickup} to ${qt.destination} (${qt.journeyType}) starting ${formatDisplayDate(qt.travelDate)}. ${totalLine}. Open interactive quote summary on our demo site or reply to confirm adjustments.`;
  };

  const previewBookingForDoc = useMemo(() => {
    if (!docPreviewQuote) return null;
    return bookings.find((b) => b.id === docPreviewQuote.bookingId) || null;
  }, [docPreviewQuote, bookings]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#101C35] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
            <MessageSquareQuote className="h-3.5 w-3.5 text-[#D6AC60]" />
            Operator Quote Builder
          </span>
          <h1 className="mt-2 font-editorial text-2xl sm:text-3xl text-[#101C35]">
            Private &amp; Package Quote Requests
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#687386]">
            Itemize vehicle package hire, fuel inclusion, driver bata, tolls, permits, night halt,
            and taxes without fabricated km formulas. Each saved quote keeps its own snapshot.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 rounded-xl border border-[#101C35]/10 bg-white p-4">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-[#687386] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search quote ref, booking ref, guest, route..."
            className="h-11 w-full rounded-lg border border-[#101C35]/15 bg-[#FAFAF7] pl-9 pr-3 text-sm focus:border-[#138A64] focus:bg-white focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter quotation status"
          className="h-11 rounded-lg border border-[#101C35]/15 bg-[#FAFAF7] px-3 text-sm text-[#101C35] focus:border-[#138A64] focus:outline-none"
        >
          <option value="ALL">All Quote Statuses</option>
          {QUOTE_STATUS_OPTIONS.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {/* Quote Request List */}
      {filteredQuotes.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#101C35]/20 bg-white p-10 text-center text-sm text-[#687386]">
          No quotation requests match your filters.
        </div>
      ) : (
        <div className="space-y-3">
          {filteredQuotes.map((qt) => {
            const vehicle = vehicleCategories.find((v) => v.id === qt.vehicleCategoryId);
            return (
              <div
                key={qt.id}
                className="rounded-xl border border-[#101C35]/12 bg-white p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xs"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#101C35]">
                      {qt.quoteRef}
                    </span>
                    <span className="text-xs text-[#687386]">({qt.bookingReference})</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        STATUS_STYLE[qt.status]
                      }`}
                    >
                      {qt.status}
                    </span>
                    {qt.isProvisional && qt.grandTotal !== null && (
                      <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800 border border-amber-200">
                        Provisional — Open Items
                      </span>
                    )}
                  </div>

                  <p className="text-base font-bold text-[#101C35]">
                    {qt.pickup} → {qt.destination}{' '}
                    <span className="text-xs font-medium text-[#687386]">({qt.journeyType})</span>
                  </p>

                  <p className="text-xs text-[#687386]">
                    <strong>{qt.customerName}</strong> ({qt.customerPhone}) ·{' '}
                    {vehicle?.shortName || qt.vehicleCategoryId} · {qt.passengers} pax ·{' '}
                    {qt.luggageBags} bags · {formatDisplayDate(qt.travelDate)}
                    {qt.returnDate ? ` to ${formatDisplayDate(qt.returnDate)}` : ''}
                  </p>

                  {qt.intermediateStops.length > 0 && (
                    <p className="text-[11px] text-[#687386]">
                      Stops: {qt.intermediateStops.join(' → ')}
                    </p>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-3 shrink-0">
                  <div className="text-left lg:text-right">
                    <p className="text-[11px] text-[#687386]">Configured Quotation Total</p>
                    <p className="text-lg font-extrabold text-[#101C35]">
                      {buildQuoteSummaryLabel(qt)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openQuoteBuilder(qt)}
                      className="min-h-[40px] rounded-lg bg-[#138A64] px-3.5 text-xs font-bold text-white hover:bg-[#0E6F50] cursor-pointer"
                    >
                      Open Quote Builder
                    </button>
                    <Link
                      to={`/book/quote/${qt.id}`}
                      className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-[#101C35]/15 px-3 text-xs font-semibold text-[#101C35] hover:bg-[#FAFAF7]"
                    >
                      <span>Customer View</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setDocPreviewQuote(qt)}
                      aria-label={`Preview quote PDF ${qt.quoteRef}`}
                      className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-[#101C35]/15 px-3 text-xs font-semibold text-[#101C35] hover:bg-[#FAFAF7] cursor-pointer"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>PDF</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Interactive Admin Quote Builder Modal */}
      {activeQuote && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A1224]/65 p-3 sm:p-6 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={`Quote Builder ${activeQuote.quoteRef}`}
        >
          <div className="flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#101C35]/15 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#101C35]/10 bg-[#101C35] px-5 py-4 text-white">
              <div>
                <p className="font-mono text-xs text-[#D6AC60]">
                  {activeQuote.quoteRef} · Linked Booking {activeQuote.bookingReference}
                </p>
                <h2 className="text-base sm:text-lg font-bold">
                  {activeQuote.pickup} → {activeQuote.destination} ({activeQuote.journeyType})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveQuoteId(null)}
                aria-label="Close quote builder"
                className="h-10 w-10 inline-flex items-center justify-center rounded-lg border border-white/15 text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              {/* Customer Itinerary Context */}
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-xl border border-[#101C35]/10 bg-[#FAFAF7] p-4 text-xs">
                <div>
                  <span className="text-[#687386] block">Customer</span>
                  <span className="font-bold text-[#101C35]">{activeQuote.customerName}</span>
                  <span className="block text-[#687386]">{activeQuote.customerPhone}</span>
                </div>
                <div>
                  <span className="text-[#687386] block">Requested Vehicle</span>
                  <span className="font-bold text-[#101C35]">
                    {vehicleCategories.find((v) => v.id === activeQuote.vehicleCategoryId)?.name}
                  </span>
                  <span className="block text-[#687386]">
                    {activeQuote.passengers} pax · {activeQuote.luggageBags} bags
                  </span>
                </div>
                <div>
                  <span className="text-[#687386] block">Travel Window</span>
                  <span className="font-bold text-[#101C35]">
                    {formatDisplayDate(activeQuote.travelDate)} (
                    {formatDisplayTime(activeQuote.pickupTime)})
                  </span>
                  {activeQuote.returnDate && (
                    <span className="block text-[#687386]">
                      Return: {formatDisplayDate(activeQuote.returnDate)}
                    </span>
                  )}
                </div>
                <div>
                  <span className="text-[#687386] block">Stops &amp; Requirements</span>
                  <span className="font-medium text-[#101C35]">
                    {activeQuote.intermediateStops.length > 0
                      ? activeQuote.intermediateStops.join(', ')
                      : 'Direct route'}
                  </span>
                  {activeQuote.specialRequirements && (
                    <span className="block text-[#687386] mt-0.5">
                      Note: {activeQuote.specialRequirements}
                    </span>
                  )}
                </div>
              </div>

              {/* Quote Line Items */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#101C35]">
                      Structured Quotation Components
                    </h3>
                    <p className="text-xs text-[#687386]">
                      Only items set to &ldquo;Separately Charged&rdquo; add numeric INR to the
                      total. Fuel or tolls marked &ldquo;Included&rdquo; are never double-counted.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddCustomLine}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#101C35]/15 px-3 text-xs font-semibold text-[#101C35] hover:bg-[#FAFAF7] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Custom Item</span>
                  </button>
                </div>

                <div className="space-y-2.5">
                  {draftLines.map((item, idx) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-[#101C35]/12 bg-white p-3.5 grid gap-3 md:grid-cols-12 md:items-center"
                    >
                      <div className="md:col-span-5">
                        <input
                          value={item.name}
                          onChange={(e) => handleLineChange(idx, { name: e.target.value })}
                          aria-label={`Line item ${idx + 1} name`}
                          className="w-full font-semibold text-xs sm:text-sm text-[#101C35] border-b border-transparent focus:border-[#138A64] focus:outline-none"
                        />
                        <input
                          value={item.description}
                          onChange={(e) => handleLineChange(idx, { description: e.target.value })}
                          aria-label={`Line item ${idx + 1} description`}
                          className="mt-0.5 w-full text-[11px] text-[#687386] border-b border-transparent focus:border-[#138A64] focus:outline-none"
                        />
                      </div>

                      <div className="md:col-span-4">
                        <select
                          value={item.inclusionState}
                          onChange={(e) =>
                            handleLineChange(idx, {
                              inclusionState: e.target.value as QuoteInclusionState,
                            })
                          }
                          aria-label={`Inclusion state for ${item.name}`}
                          className="h-10 w-full rounded-lg border border-[#101C35]/15 bg-[#FAFAF7] px-2.5 text-xs font-semibold text-[#101C35]"
                        >
                          {INCLUSION_STATES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="md:col-span-2">
                        {item.inclusionState === 'Separately Charged' ? (
                          <input
                            type="number"
                            min={0}
                            placeholder="INR amount"
                            value={item.amount ?? ''}
                            onChange={(e) =>
                              handleLineChange(idx, {
                                amount:
                                  e.target.value === ''
                                    ? null
                                    : Math.max(0, Number(e.target.value)),
                              })
                            }
                            aria-label={`Amount in INR for ${item.name}`}
                            className="h-10 w-full rounded-lg border border-[#138A64]/40 bg-white px-2.5 text-xs font-bold text-[#101C35]"
                          />
                        ) : (
                          <span className="block text-[11px] font-medium text-[#687386] px-1">
                            {item.inclusionState}
                          </span>
                        )}
                      </div>

                      <div className="md:col-span-1 flex justify-end">
                        {item.optional && (
                          <button
                            type="button"
                            onClick={() => handleRemoveLine(idx)}
                            aria-label={`Remove ${item.name}`}
                            className="h-9 w-9 inline-flex items-center justify-center rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Adjustments, Status & Totals */}
              <div className="grid gap-5 lg:grid-cols-2">
                <div className="space-y-3 rounded-xl border border-[#101C35]/10 bg-[#FAFAF7] p-4">
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#101C35] mb-1">
                        Discount (INR)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={draftDiscount}
                        onChange={(e) => setDraftDiscount(Math.max(0, Number(e.target.value)))}
                        className="h-10 w-full rounded-lg border border-[#101C35]/15 bg-white px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#101C35] mb-1">
                        Tax Amount (INR — Only If Applicable)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={draftTaxAmount}
                        onChange={(e) => setDraftTaxAmount(Math.max(0, Number(e.target.value)))}
                        className="h-10 w-full rounded-lg border border-[#101C35]/15 bg-white px-3 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#101C35] mb-1">
                        Quote Status
                      </label>
                      <select
                        value={draftStatus}
                        onChange={(e) => setDraftStatus(e.target.value as QuoteStatus)}
                        className="h-10 w-full rounded-lg border border-[#101C35]/15 bg-white px-3 text-xs font-semibold"
                      >
                        {QUOTE_STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#101C35] mb-1">
                        Valid Until (Optional)
                      </label>
                      <input
                        type="date"
                        value={draftValidUntil}
                        onChange={(e) => setDraftValidUntil(e.target.value)}
                        className="h-10 w-full rounded-lg border border-[#101C35]/15 bg-white px-3 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#101C35] mb-1">
                      Operator Notes (Visible to Customer)
                    </label>
                    <textarea
                      rows={2}
                      value={draftNotes}
                      onChange={(e) => setDraftNotes(e.target.value)}
                      placeholder="Specify parking, temple entry, or route notes..."
                      className="w-full rounded-lg border border-[#101C35]/15 bg-white p-2.5 text-xs"
                    />
                  </div>
                </div>

                {/* Live Summary Card */}
                <div className="flex flex-col justify-between rounded-xl border border-[#101C35]/15 bg-[#101C35] p-5 text-white">
                  <div className="space-y-2 text-xs">
                    <p className="font-bold uppercase tracking-wider text-[#D6AC60]">
                      Customer Quotation Preview Summary
                    </p>
                    <div className="flex justify-between pt-2">
                      <span className="text-white/70">Configured Numeric Charges</span>
                      <span className="font-semibold">{formatINR(liveFinancials.subtotal)}</span>
                    </div>
                    {draftDiscount > 0 && (
                      <div className="flex justify-between text-[#E9F5EF]">
                        <span>Configured Discount</span>
                        <span>- {formatINR(draftDiscount)}</span>
                      </div>
                    )}
                    {draftTaxAmount > 0 && (
                      <div className="flex justify-between">
                        <span className="text-white/70">{draftTaxLabel}</span>
                        <span>+ {formatINR(draftTaxAmount)}</span>
                      </div>
                    )}
                    <div className="border-t border-white/15 pt-3 flex items-baseline justify-between">
                      <span className="font-semibold text-white/85">Calculated Total</span>
                      <span className="text-2xl font-extrabold text-[#138A64]">
                        {liveFinancials.grandTotal !== null
                          ? formatINR(liveFinancials.grandTotal)
                          : 'Pending Pricing'}
                      </span>
                    </div>

                    {liveFinancials.isProvisional && (
                      <div className="mt-3 rounded-lg border border-[#D6AC60]/40 bg-[#D6AC60]/10 p-3 text-[11px] text-[#FCE9C3] flex items-start gap-2">
                        <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold">Marked Provisional</p>
                          {liveFinancials.toBeConfirmedItems.length > 0 && (
                            <p className="mt-0.5">
                              To confirm: {liveFinancials.toBeConfirmedItems.join(', ')}
                            </p>
                          )}
                          {liveFinancials.actualsItems.length > 0 && (
                            <p className="mt-0.5">
                              Payable at actuals: {liveFinancials.actualsItems.join(', ')}
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <a
                      href={buildWhatsAppUrl(
                        BUSINESS_CONFIG.contact.whatsappNumber,
                        buildWhatsAppQuoteMessage(activeQuote)
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/20 px-3 text-xs font-semibold text-white hover:bg-white/10"
                    >
                      <MessageCircle className="h-4 w-4 text-[#138A64]" />
                      <span>WhatsApp Prefill</span>
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        setDocPreviewQuote({
                          ...activeQuote,
                          lineItems: draftLines,
                          discount: draftDiscount,
                          taxAmount: draftTaxAmount,
                          taxLabel: draftTaxLabel,
                          subtotal: liveFinancials.subtotal,
                          grandTotal: liveFinancials.grandTotal,
                          isProvisional: liveFinancials.isProvisional,
                          status: draftStatus,
                          operatorNotes: draftNotes,
                        })
                      }
                      className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/20 px-3 text-xs font-semibold text-white hover:bg-white/10 cursor-pointer"
                    >
                      <FileText className="h-4 w-4" />
                      <span>Preview PDF</span>
                    </button>
                  </div>
                </div>
              </div>

              {saveFeedback && (
                <div className="rounded-xl border border-[#138A64]/30 bg-[#E9F5EF] p-3 text-xs font-semibold text-[#0E6F50] flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{saveFeedback}</span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#101C35]/10 bg-[#FAFAF7] px-5 py-3.5">
              <Link
                to={`/book/quote/${activeQuote.id}`}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#138A64] hover:underline"
              >
                <span>Open Customer Quotation Link</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
              <div className="flex flex-wrap items-center gap-2.5">
                {activeQuote.status !== 'Accepted (Demo)' && liveFinancials.hasConfirmedPricing && (
                  <button
                    type="button"
                    onClick={handleAcceptSimulation}
                    className="min-h-[42px] rounded-lg border border-[#138A64] bg-white px-4 text-xs font-bold text-[#138A64] hover:bg-[#E9F5EF] cursor-pointer"
                  >
                    Simulate Customer Accept → Dispatch
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleSaveSnapshot}
                  className="min-h-[42px] rounded-lg bg-[#138A64] px-5 text-xs font-bold text-white hover:bg-[#0E6F50] cursor-pointer"
                >
                  Save Quote Snapshot
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {docPreviewQuote && previewBookingForDoc && (
        <DocumentPreviewModal
          open={true}
          onClose={() => setDocPreviewQuote(null)}
          kind="quote"
          booking={previewBookingForDoc}
          quote={docPreviewQuote}
          vehicleName={
            vehicleCategories.find((v) => v.id === docPreviewQuote.vehicleCategoryId)?.name ||
            docPreviewQuote.vehicleCategoryId
          }
        />
      )}
    </div>
  );
};
