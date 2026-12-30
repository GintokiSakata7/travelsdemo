import { BUSINESS_CONFIG } from '../config/business';
import type { BookingRecord, DriverProfile, FleetUnit, TripRecord } from '../types';
import { formatDisplayDate, formatDisplayTime, formatINR, formatTimestamp } from './formatters';

export type DocumentKind = 'confirmation' | 'receipt' | 'itinerary' | 'trip-sheet';

interface DocumentInput {
  kind: DocumentKind;
  booking: BookingRecord;
  vehicleName: string;
  fleetUnit?: FleetUnit;
  driver?: DriverProfile;
  trip?: TripRecord;
}

function getTitleByKind(kind: DocumentKind): string {
  switch (kind) {
    case 'confirmation':
      return 'BOOKING CONFIRMATION (DEMO)';
    case 'receipt':
      return 'SIMULATED ADVANCE RECEIPT (DEMO)';
    case 'itinerary':
      return 'SAMPLE JOURNEY ITINERARY (DEMO)';
    case 'trip-sheet':
      return 'DRIVER DISPATCH TRIP SHEET (DEMO)';
  }
}

/**
 * Dynamically imports jsPDF only when a user requests a PDF download
 * so the initial bundle stays lean on mobile devices.
 */
export async function downloadBookingDocumentPdf(input: DocumentInput): Promise<void> {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 44;
  const contentWidth = pageWidth - margin * 2;
  let y = 44;

  // Header Banner
  doc.setFillColor(16, 28, 53); // #101C35 Deep midnight navy
  doc.rect(0, 0, pageWidth, 108, 'F');

  doc.setTextColor(214, 172, 96); // #D6AC60 Warm accent
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(getTitleByKind(input.kind), margin, 36);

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

  // Reference pill on top-right
  doc.setFillColor(19, 138, 100); // #138A64 Emerald
  doc.roundedRect(pageWidth - margin - 135, 32, 135, 42, 6, 6, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.text('BOOKING REF (DEMO)', pageWidth - margin - 123, 48);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(input.booking.reference, pageWidth - margin - 123, 65);

  y = 138;

  // Clear Demo Disclaimer Bar
  doc.setFillColor(233, 245, 239); // #E9F5EF Soft mint
  doc.roundedRect(margin, y, contentWidth, 34, 4, 4, 'F');
  doc.setTextColor(19, 138, 100);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text(
    'FRONTEND DEMONSTRATION DOCUMENT — Simulated booking record for client preview. Not a live tax invoice or confirmed dispatch.',
    margin + 12,
    y + 21
  );
  y += 54;

  const drawSectionHeading = (label: string) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(16, 28, 53);
    doc.text(label.toUpperCase(), margin, y);
    doc.setDrawColor(222, 227, 235);
    doc.line(margin, y + 6, pageWidth - margin, y + 6);
    y += 22;
  };

  const drawRow = (label: string, value: string) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(104, 115, 134);
    doc.text(label, margin, y);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(16, 28, 53);
    const wrapped = doc.splitTextToSize(value || '—', contentWidth - 170);
    doc.text(wrapped, margin + 170, y);
    y += Math.max(18, wrapped.length * 14 + 4);
  };

  drawSectionHeading('Journey & Booking Summary');
  drawRow('Booking Reference', input.booking.reference);
  drawRow('Generated At', formatTimestamp(new Date().toISOString()));
  drawRow('Customer Name', input.booking.customerName);
  drawRow('Mobile Number', input.booking.customerPhone);
  if (input.booking.customerEmail) {
    drawRow('Email', input.booking.customerEmail);
  }
  drawRow('Route', `${input.booking.pickup} to ${input.booking.destination}`);
  drawRow('Journey Type', input.booking.journeyType);
  drawRow(
    'Scheduled Departure',
    `${formatDisplayDate(input.booking.travelDate)} at ${formatDisplayTime(input.booking.pickupTime)}`
  );
  drawRow('Passengers', `${input.booking.passengers} Traveler(s)`);
  drawRow('Selected Category', `${input.vehicleName} (₹${input.booking.ratePerKm}/km)`);
  drawRow('Booking Status', input.booking.bookingStatus);

  y += 8;

  if (input.kind === 'receipt' || input.kind === 'confirmation') {
    drawSectionHeading('Indicative Fare & Demo Advance Breakdown');
    drawRow('Illustrative Distance Used', `${input.booking.distanceKm} km`);
    drawRow('Configured Base Rate', `INR ${input.booking.ratePerKm}/km`);
    drawRow(
      'Estimated Base Fare',
      `INR ${input.booking.estimatedFare.toLocaleString('en-IN')} ${
        input.booking.isIllustrativeExampleQuote ? '(Illustrative Quote)' : '(Indicative)'
      }`
    );
    drawRow('Demo Advance Amount', `INR ${input.booking.advanceAmount.toLocaleString('en-IN')}`);
    drawRow('Payment Simulation Status', input.booking.paymentStatus);
    drawRow(
      'Remaining Estimated Balance',
      `INR ${input.booking.remainingEstimate.toLocaleString('en-IN')} (Excludes tolls, permits & driver allowance)`
    );
  }

  if (input.kind === 'itinerary') {
    drawSectionHeading('Suggested Travel Coordination Milestones (Sample)');
    drawRow('Step 1 — Pre-Departure', 'Driver & vehicle details verified via WhatsApp coordination desk');
    drawRow(
      'Step 2 — Pickup Window',
      `Reporting at ${input.booking.pickup} on ${formatDisplayDate(input.booking.travelDate)} (${formatDisplayTime(
        input.booking.pickupTime
      )})`
    );
    drawRow(
      'Step 3 — Destination Corridor',
      `Road transfer toward ${input.booking.destination} (${input.booking.journeyType})`
    );
    drawRow(
      'Step 4 — Custom Halts',
      input.booking.specialInstructions || 'Breaks, darshan timings, and return schedule coordinated directly with guest'
    );
  }

  if (input.kind === 'trip-sheet' || input.fleetUnit || input.driver) {
    y += 4;
    drawSectionHeading('Fleet & Driver Allocation (Demo Dispatch)');
    drawRow('Trip ID', input.trip?.id || input.booking.tripId || 'Pending Trip ID');
    drawRow(
      'Assigned Fleet Unit',
      input.fleetUnit ? `${input.fleetUnit.label} [${input.fleetUnit.unitCode}]` : 'To be assigned by dispatch'
    );
    drawRow(
      'Assigned Driver',
      input.driver
        ? `${input.driver.name} (${input.driver.contactPlaceholder})`
        : 'Pending driver allocation'
    );
    drawRow(
      'Special Instructions',
      input.booking.specialInstructions || 'Standard highway comfort protocols apply'
    );
  }

  // Footer
  const footerY = doc.internal.pageSize.getHeight() - 48;
  doc.setDrawColor(222, 227, 235);
  doc.line(margin, footerY - 14, pageWidth - margin, footerY - 14);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(104, 115, 134);
  doc.text(
    `${BUSINESS_CONFIG.brand.name} — ${BUSINESS_CONFIG.contact.officeAddress}`,
    margin,
    footerY
  );
  doc.text(
    'Generated locally in browser via Suranna Travels Client Demo by Majin Studios.',
    margin,
    footerY + 13
  );

  doc.save(`${input.booking.reference}-${input.kind}-demo.pdf`);
}

export function buildPrintableSummaryText(input: DocumentInput): string {
  return [
    `${BUSINESS_CONFIG.brand.name} — ${getTitleByKind(input.kind)}`,
    `Reference: ${input.booking.reference}`,
    `Guest: ${input.booking.customerName} (${input.booking.customerPhone})`,
    `Route: ${input.booking.pickup} -> ${input.booking.destination} (${input.booking.journeyType})`,
    `Date & Time: ${formatDisplayDate(input.booking.travelDate)} at ${formatDisplayTime(input.booking.pickupTime)}`,
    `Vehicle: ${input.vehicleName} | Passengers: ${input.booking.passengers}`,
    `Indicative Base Fare: ${formatINR(input.booking.estimatedFare)}`,
    `Simulated Advance: ${formatINR(input.booking.advanceAmount)} (${input.booking.paymentStatus})`,
    `Remaining Estimate: ${formatINR(input.booking.remainingEstimate)} (Tolls, parking & driver allowance extra)`,
    `Note: Simulated frontend demonstration document.`,
  ].join('\n');
}
