import { BUSINESS_CONFIG } from '../config/business';
import type {
  BookingRecord,
  DriverProfile,
  FleetUnit,
  QuoteRecord,
  ScheduledDeparture,
  TripRecord,
} from '../types';
import { formatDisplayDate, formatDisplayTime, formatINR, formatTimestamp } from './formatters';

export type DocumentKind =
  | 'confirmation'
  | 'quote'
  | 'receipt'
  | 'itinerary'
  | 'trip-sheet';

interface DocumentInput {
  kind: DocumentKind;
  booking: BookingRecord;
  vehicleName: string;
  departure?: ScheduledDeparture;
  quote?: QuoteRecord;
  fleetUnit?: FleetUnit;
  driver?: DriverProfile;
  trip?: TripRecord;
}

function getTitleByKind(kind: DocumentKind, booking: BookingRecord): string {
  switch (kind) {
    case 'quote':
      return 'PRIVATE TRIP QUOTATION (DEMO)';
    case 'receipt':
      return 'SIMULATED PAYMENT RECEIPT (DEMO)';
    case 'itinerary':
      return 'SAMPLE JOURNEY ITINERARY (DEMO)';
    case 'trip-sheet':
      return 'DRIVER DISPATCH TRIP SHEET (DEMO)';
    case 'confirmation':
      if (booking.bookingType === 'shared-seat' || booking.packageBookingMode === 'shared-departure') {
        return 'SHARED-SEAT BOOKING CONFIRMATION (DEMO)';
      }
      if (booking.bookingType === 'package') {
        return 'PACKAGE ENQUIRY / RESERVATION SUMMARY (DEMO)';
      }
      return 'PRIVATE TRIP BOOKING CONFIRMATION (DEMO)';
  }
}

export async function downloadBookingDocumentPdf(input: DocumentInput): Promise<void> {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 44;
  const contentWidth = pageWidth - margin * 2;
  let y = 44;

  // Header Banner
  doc.setFillColor(16, 28, 53);
  doc.rect(0, 0, pageWidth, 108, 'F');

  doc.setTextColor(214, 172, 96);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(getTitleByKind(input.kind, input.booking), margin, 36);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.text(BUSINESS_CONFIG.brand.name, margin, 64);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(220, 228, 240);
  doc.text(
    `${BUSINESS_CONFIG.contact.phoneDisplay}  |  ${BUSINESS_CONFIG.contact.email}`,
    margin,
    86
  );

  doc.setFillColor(19, 138, 100);
  doc.roundedRect(pageWidth - margin - 140, 32, 140, 42, 6, 6, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.text(input.quote && input.kind === 'quote' ? 'QUOTE REF (DEMO)' : 'BOOKING REF (DEMO)', pageWidth - margin - 128, 48);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(
    input.quote && input.kind === 'quote' ? input.quote.quoteRef : input.booking.reference,
    pageWidth - margin - 128,
    65
  );

  y = 136;

  doc.setFillColor(233, 245, 239);
  doc.roundedRect(margin, y, contentWidth, 34, 4, 4, 'F');
  doc.setTextColor(19, 138, 100);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text(
    'FRONTEND DEMONSTRATION DOCUMENT — Simulated operational preview. Not a live tax invoice or external dispatch.',
    margin + 12,
    y + 21
  );
  y += 54;

  const drawSectionHeading = (label: string) => {
    if (y > 720) {
      doc.addPage();
      y = 48;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(16, 28, 53);
    doc.text(label.toUpperCase(), margin, y);
    doc.setDrawColor(222, 227, 235);
    doc.line(margin, y + 6, pageWidth - margin, y + 6);
    y += 22;
  };

  const drawRow = (label: string, value: string) => {
    if (y > 760) {
      doc.addPage();
      y = 48;
    }
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(104, 115, 134);
    doc.text(label, margin, y);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(16, 28, 53);
    const wrapped = doc.splitTextToSize(value || '—', contentWidth - 175);
    doc.text(wrapped, margin + 175, y);
    y += Math.max(17, wrapped.length * 13 + 4);
  };

  drawSectionHeading('Customer & Journey Summary');
  drawRow('Booking Reference', input.booking.reference);
  drawRow('Booking Model', input.booking.bookingType.toUpperCase());
  drawRow('Generated At', formatTimestamp(new Date().toISOString()));
  drawRow('Customer Name', input.booking.customerName);
  drawRow('Mobile Number', input.booking.customerPhone);
  if (input.booking.customerEmail) drawRow('Email', input.booking.customerEmail);
  drawRow('Route', `${input.booking.pickup} to ${input.booking.destination}`);
  if (input.booking.intermediateStops && input.booking.intermediateStops.length > 0) {
    drawRow('Intermediate Stops', input.booking.intermediateStops.join(', '));
  }
  drawRow(
    'Travel Schedule',
    `${formatDisplayDate(input.booking.travelDate)} at ${formatDisplayTime(input.booking.pickupTime)}${
      input.booking.returnDate ? ` (Return: ${formatDisplayDate(input.booking.returnDate)})` : ''
    }`
  );
  drawRow('Booking Status', input.booking.bookingStatus);

  // Shared-seat specific block
  if (input.departure || input.booking.reservedSeats) {
    y += 6;
    drawSectionHeading('Scheduled Departure & Seat Details');
    if (input.departure) {
      drawRow('Departure Code', input.departure.code);
      drawRow('Boarding Hub', input.departure.pickupPoint);
      drawRow('Drop Hub', input.departure.dropPoint);
      drawRow('Coach Category', `${input.vehicleName} (${input.departure.capacity} total seats)`);
    }
    drawRow('Reserved Seats', `${input.booking.reservedSeats || input.booking.passengers} Seat(s)`);
    if (input.booking.farePerSeat) {
      drawRow('Fare Per Seat', `INR ${input.booking.farePerSeat.toLocaleString('en-IN')}`);
    }
    if (input.booking.bookingValue !== null) {
      drawRow('Total Seat Fare', `INR ${input.booking.bookingValue.toLocaleString('en-IN')}`);
    }
  } else {
    drawRow('Passengers', `${input.booking.passengers} Traveler(s)`);
    if (input.booking.luggageBags !== undefined) {
      drawRow('Luggage Estimate', `${input.booking.luggageBags} Bag(s)`);
    }
    drawRow('Vehicle Category', input.vehicleName);
  }

  // Quotation line items block
  if (input.quote && (input.kind === 'quote' || input.kind === 'confirmation')) {
    y += 8;
    drawSectionHeading(`Quotation Line Items (${input.quote.quoteRef})`);
    drawRow('Quotation Status', input.quote.status);
    for (const item of input.quote.lineItems) {
      const valueText =
        item.inclusionState === 'Separately Charged' && item.amount !== null
          ? `INR ${item.amount.toLocaleString('en-IN')} (${item.inclusionState})`
          : item.inclusionState;
      drawRow(item.name, valueText);
    }
    if (input.quote.discount > 0) {
      drawRow('Discount', `- INR ${input.quote.discount.toLocaleString('en-IN')}`);
    }
    if (input.quote.taxAmount > 0) {
      drawRow(input.quote.taxLabel || 'Applicable Tax', `INR ${input.quote.taxAmount.toLocaleString('en-IN')}`);
    }
    drawRow(
      'Grand Total',
      input.quote.grandTotal !== null
        ? `INR ${input.quote.grandTotal.toLocaleString('en-IN')}${
            input.quote.isProvisional ? ' (Provisional — unconfirmed charges excluded)' : ''
          }`
        : 'Pending Operator Pricing'
    );
  }

  // Receipt / financial block
  if (input.kind === 'receipt') {
    y += 8;
    drawSectionHeading('Simulated Payment Summary');
    drawRow(
      'Booking Value',
      input.booking.bookingValue !== null
        ? `INR ${input.booking.bookingValue.toLocaleString('en-IN')}${
            input.booking.isProvisionalValue ? ' (Provisional)' : ''
          }`
        : 'Awaiting Quote'
    );
    drawRow('Amount Collected (Demo)', `INR ${input.booking.amountCollectedDemo.toLocaleString('en-IN')}`);
    drawRow('Payment Simulation Status', input.booking.paymentStatus);
    if (input.booking.bookingValue !== null) {
      const pending = Math.max(0, input.booking.bookingValue - input.booking.amountCollectedDemo);
      drawRow('Remaining Estimate', `INR ${pending.toLocaleString('en-IN')}`);
    }
  }

  // Itinerary block
  if (input.kind === 'itinerary') {
    y += 8;
    drawSectionHeading('Sample Itinerary Milestones');
    drawRow(
      'Departure',
      `${input.booking.pickup} on ${formatDisplayDate(input.booking.travelDate)} (${formatDisplayTime(
        input.booking.pickupTime
      )})`
    );
    if (input.booking.intermediateStops && input.booking.intermediateStops.length > 0) {
      drawRow('Planned Halts', input.booking.intermediateStops.join(' -> '));
    }
    drawRow('Destination', input.booking.destination);
    if (input.booking.returnDate) {
      drawRow('Return Date', formatDisplayDate(input.booking.returnDate));
    }
    drawRow('Guest Notes', input.booking.specialInstructions || 'Standard coordination');
  }

  // Dispatch block (ONLY show assigned vehicle & driver when actually assigned!)
  if (
    input.kind === 'trip-sheet' ||
    (input.booking.bookingType !== 'shared-seat' &&
      (input.booking.assignedFleetUnitId || input.booking.assignedDriverId))
  ) {
    y += 6;
    drawSectionHeading('Dispatch & Vehicle Allocation');
    drawRow('Trip ID', input.trip?.id || input.booking.tripId || 'Not Yet Dispatched');
    drawRow(
      'Assigned Fleet Unit',
      input.fleetUnit ? `${input.fleetUnit.label} [${input.fleetUnit.unitCode}]` : 'Not Yet Assigned'
    );
    drawRow(
      'Assigned Driver',
      input.driver
        ? `${input.driver.name} (${input.driver.contactPlaceholder})`
        : 'Not Yet Assigned'
    );
  }

  const footerY = doc.internal.pageSize.getHeight() - 48;
  doc.setDrawColor(222, 227, 235);
  doc.line(margin, footerY - 14, pageWidth - margin, footerY - 14);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(104, 115, 134);
  doc.text(`${BUSINESS_CONFIG.brand.name} — ${BUSINESS_CONFIG.contact.officeAddress}`, margin, footerY);
  doc.text(
    'Generated locally in browser via Suranna Travels Client Demo by Majin Studios.',
    margin,
    footerY + 13
  );

  const fileTag = input.quote && input.kind === 'quote' ? input.quote.quoteRef : input.booking.reference;
  doc.save(`${fileTag}-${input.kind}-demo.pdf`);
}

export function buildPrintableSummaryText(input: DocumentInput): string {
  return [
    `${BUSINESS_CONFIG.brand.name} — ${getTitleByKind(input.kind, input.booking)}`,
    `Ref: ${input.booking.reference}`,
    `Guest: ${input.booking.customerName} (${input.booking.customerPhone})`,
    `Route: ${input.booking.pickup} -> ${input.booking.destination}`,
    `Date: ${formatDisplayDate(input.booking.travelDate)} at ${formatDisplayTime(input.booking.pickupTime)}`,
    `Amount Collected (Demo): ${formatINR(input.booking.amountCollectedDemo)} (${input.booking.paymentStatus})`,
  ].join('\n');
}
