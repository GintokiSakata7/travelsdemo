# SURANNA TRAVELS — Premium Travel Booking Platform & Operations Demo

An interactive, mobile-first, frontend-only travel booking platform and connected operations dashboard designed and built by **Majin Studios** as a client-facing product demonstration for **Suranna Travels**.

> **Important Notice:** This is a 100% frontend-only client demonstration. There is no backend server, no database, no live payment gateway, no live maps distance API, and no WhatsApp Business API integration. All bookings, simulated UPI advance receipts, fleet availability updates, driver assignments, and WhatsApp notification previews run locally in the browser and persist via `localStorage`.

---

## 1. Quick Start

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

---

## 2. Available Routes

### Customer-Facing Website
- `/` — Cinematic Hero, Quick Ride Finder widget, Trust Strip, Why Travel With Us (`#about`), Interactive Fleet Showcase, Curated Tour Packages, Fare Calculator Preview, Booking Workflow, Digital Automation Preview, and QR Scan-to-Book section
- `/fleet` — Vehicle discovery & side-by-side comparison (`Toyota Innova Crysta` & `17-Seater Traveller`)
- `/fleet/:vehicleId` — Dedicated vehicle gallery, specs, live demo availability, and prefilled booking action
- `/packages` — Destination highlights (`Tirupati`, `Sabarimala`, `Goa`, `Araku Valley`) & two featured package groupings
- `/packages/:packageId` — Editorial package detail gallery, destination focus selector, disclaimer, and WhatsApp enquiry
- `/book` — Multi-step booking flow with interactive Fare Calculator, illustrative route presets, illustrative Hyderabad → Tirupati (`₹14,200`) showcase quote, guest form validation, and simulated UPI advance screen (`₹2,000`)
- `/booking/confirmation` — Instant booking reference, simulated advance summary, browser-generated PDF downloads (Confirmation, Receipt, Sample Itinerary), and pre-filled WhatsApp enquiry
- `/contact` — Configurable contact channels and simulated enquiry form

### Operations Admin Dashboard (Demo)
- `/admin` — Demo entry screen + KPI Overview (`47` bookings / `₹1,54,000` revenue / `13` on trip / `9` available illustrative baseline combined with live browser submissions), date-range filters (`Today`, `Last 7 days`, `Last 30 days`), SVG trend charts, and fleet utilization
- `/admin/bookings` — Searchable & filterable bookings table (responsive cards on mobile), detail/edit drawer, status updates, and conflict-checked vehicle/driver assignment
- `/admin/fleet` — Live fleet unit availability management (`Available`, `On Trip`, `Unavailable`), live category per-km rate editor, and local sample unit addition
- `/admin/drivers` — Privacy-safe sample driver roster with assignment modal
- `/admin/trips` — Chronological trip schedule (`Upcoming`, `Ongoing`, `Completed`, `Cancelled (Demo)`), conflict-protected dispatch assignment, and Driver Trip Sheet generator
- `/admin/payments` — Simulated advance logs and printable/downloadable sample receipts
- `/admin/documents` — Browser-generated PDF suite + interactive two-column **WhatsApp Automation Demonstration**

---

## 3. Where to Change Brand Information & Pricing

All configurable business details live in one central file:

- [`src/config/business.ts`](src/config/business.ts)
  - `brand.name`, `brand.tagline`, `brand.copyrightHolder`
  - `contact.phoneDisplay`, `contact.whatsappNumber`, `contact.email`, `contact.officeAddress`, `contact.serviceRegions`, `contact.socialLinks`
  - `booking.defaultAdvanceAmount` (default: `2000`), `booking.demoUpiId`, `booking.deployedBaseOrigin` (optional override for the QR code target URL)
  - `pricing.vehicles` (`innova-crysta`: `₹18/km`, `7 seats`; `traveller-17`: `₹26/km`, `17 seats`)
  - `pricing.packages` (`tirupati-sabarimala`: `₹3,999` indicative starting price; `goa-araku`: `₹4,999` indicative starting price)
  - `illustrativeRoutes` & `pricing.illustrativeQuote` (`Hyderabad → Tirupati` ₹14,200 showcase example)
  - `adminOverviewBaseline` (illustrative baseline metrics for `today`, `7d`, `30d`)

Vehicle galleries and package editorial copy live in:
- [`src/data/vehicles.ts`](src/data/vehicles.ts)
- [`src/data/packages.ts`](src/data/packages.ts)

---

## 4. How Connected Demo State & LocalStorage Work

Global shared state is managed in [`src/context/AppContext.tsx`](src/context/AppContext.tsx) and persisted automatically to `localStorage` under the key `suranna_travels_demo_state_v1`.

- **Customer Booking → Admin Sync:** Submitting a booking in `/book` creates a new `BookingRecord`, a paired `TripRecord`, logs activity notifications, and reserves an available `FleetUnit` in that vehicle category (reducing available count across both `/fleet` and `/admin/fleet`).
- **Admin Dispatch → Fleet & Trip Sync:** Assigning a vehicle unit and driver updates the trip, booking, unit (`On Trip`), and driver (`On Trip`) while preventing conflicting double-assignments to active trips. Completing or cancelling a trip automatically releases the assigned unit and driver back to `Available`.
- **Live Rate Sync:** Updating category ₹/km rates in `/admin/fleet` immediately updates `/fleet`, `/book` fare calculation, and customer previews.
- **Browser-Generated PDFs:** [`src/utils/documentGenerator.ts`](src/utils/documentGenerator.ts) dynamically loads `jspdf` to generate downloadable A4 PDFs (Booking Confirmation, Sample Payment Receipt, Sample Itinerary, and Driver Trip Sheet) entirely inside the browser.

### How to Reset Demo Data

Inside `/admin` (top bar), click **Reset Demo** → **Confirm Reset** to clear `localStorage` and restore the original seeded dataset (`13` On Trip, `9` Available, `7` seeded bookings, and baseline overview metrics).

---

## 5. Local Photography & Asset Manifest

All photographs are downloaded, resized, compressed, and converted to `.webp` (with `-sm.webp` 720w mobile variants) inside `public/images/`:

- `public/images/hero/` — Hero and road-trip editorial scenes
- `public/images/fleet/` — Toyota Innova Crysta and Force Traveller exterior/interior galleries
- `public/images/destinations/` — Tirupati, Sabarimala, Goa, and Araku Valley photography
- `public/images/experiences/` — Scenic ghat highway & national highway views
- `public/images/asset-manifest.json` — Complete manifest documenting dimensions, file sizes, usage, and source attribution
