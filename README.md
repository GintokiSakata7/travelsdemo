# SURANNA TRAVELS — Multi-Mode Travel Booking & Operations Demo

A responsive, frontend-only travel booking platform and connected operations dashboard built for **SURANNA TRAVELS** by **Majin Studios** using React 19, Vite, TypeScript, Tailwind CSS 4, Framer Motion, GSAP, Lucide Icons, jsPDF, and QRCode.

> **Important Demonstration Notice:** This application runs 100% in the browser with no backend, no database, no live map fare API, no payment gateway, and no WhatsApp Business API. All bookings, schedules, seat counts, quotations, receipts, and dispatch actions persist locally via `LocalStorage` for demonstration purposes.

---

## Quick Start

```bash
npm install
npm run dev
```

Build & lint verification:

```bash
npm run lint
npm run build
```

---

## Travel Booking Models

The platform models three distinct customer journeys instead of forcing all trips into a single generic `distance * per-km` formula:

### 1. Shared-Seat Booking (`/book/seats`)
- Built for solo travellers, couples, and small groups joining an illustrative scheduled departure (e.g., `Hyderabad → Tirupati`, `17-Seater Traveller`).
- Displays configured capacity, reserved seats, and remaining open seats derived strictly from non-cancelled bookings.
- Calculates fare solely from `selectedSeats × configuredFarePerSeat`.
- **Inventory integrity:** Reserving seats decrements remaining departure seats without blocking any unrelated physical vehicle category in exclusive dispatch. Cancelling a seat reservation releases those seats back to inventory, and overselling beyond remaining capacity is prevented.

### 2. Private Vehicle Hire (`/book/private` & `/book/quote/:quoteId`)
- Built for families, friends, corporate teams, and custom itineraries booking an entire vehicle category (`Toyota Innova Crysta` — 7 seats AC, or `17-Seater Traveller` — 17 seats pushback AC).
- Supports **One Way**, **Round Trip**, **Multi-Day Journey**, and **Custom Itinerary** with intermediate stops, return dates, luggage bags, and special requirements.
- **No fabricated instant km billing:** Submitting a private trip creates an itemized **Quote Request** synced immediately to **Admin → Quote Requests**. Where an illustrative sample quote exists (such as the Hyderabad–Tirupati Innova ₹28,500 or 17-Seater Traveller ₹48,500 market showcase examples), it is displayed with explicit inclusion and exclusion notes rather than claiming a verified all-inclusive price.
- Customers can view prepared quotations interactively at `/book/quote/:quoteId`, verify every included/additional/actuals component, check provisional markers, and simulate acceptance or proceed via WhatsApp enquiry.

### 3. Tour Package Bookings (`/packages`, `/packages/:packageId`, `/book/package`)
- Highlights destinations independently (**Tirupati**, **Sabarimala**, **Goa**, **Araku Valley**) grouped under configurable showcase packages:
  - `Tirupati / Sabarimala` — ₹5,999 (`Starting Price`, unconfirmed pricing basis)
  - `Goa / Araku` — ₹9,999 (`Starting Price`, unconfirmed pricing basis)
- Never multiplies indicative starting prices by passenger count unless explicitly configured as `Per Person`.
- Offers mode selection per package (**Join Scheduled Shared Departure** vs **Hire Exclusive Private Vehicle** vs **Availability Enquiry**) without inventing hotels, meals, darshan tickets, or unverified package inclusions.

---

## Customer Website Routes

| Route | Purpose |
| :--- | :--- |
| `/` | Editorial homepage introducing all three booking journeys, popular destinations, scheduled shared departures, private fleet preview, package highlights, document automation preview, QR scan-to-book, and contact CTAs |
| `/book` | Mode selector hub routing clearly to Shared Seats, Private Hire, Packages, or Customer Quotation lookup |
| `/book/seats` | Scheduled departure search, seat availability viewer, seat reservation checkout |
| `/book/private` | Exclusive private vehicle hire & custom itinerary quotation request flow |
| `/book/package` | Destination-first tour package booking flow (shared departure or private package mode) |
| `/book/quote/:quoteId` | Interactive customer-facing itemized quotation review & demo acceptance screen |
| `/booking/confirmation` | Mode-aware demo confirmation with downloadable PDF Confirmation, Sample Receipt, Quotation (if applicable), and Journey Itinerary |
| `/fleet` & `/fleet/:vehicleId` | Vehicle category showcase, image galleries, group suitability, specs comparison, and Private Hire CTAs |
| `/packages` & `/packages/:packageId` | Destination magazine experience & package mode selection |
| `/contact` | Enquiry details & configurable contact placeholders |

---

## Admin Operations Dashboard (`/admin`)

All customer submissions sync in real time with the connected Admin workspace:

| Admin Route | Capabilities |
| :--- | :--- |
| `/admin` | **Overview:** Distinguishes illustrative historical benchmarks (`47` sample bookings / `₹3,24,000` sample booking value in 30d) from live session metrics: shared seats reserved/open, open quote pipeline (not counted as revenue), confirmed exclusive dispatches, and simulated advances collected |
| `/admin/bookings` | **Bookings:** Search & filter by booking type (`shared-seat`, `private-hire`, `package`, `custom-quote`), status, date, and route. Never attaches whole-vehicle dispatch controls to shared-seat bookings |
| `/admin/departures` | **Departures & Seats:** Add, edit, or cancel scheduled coach departures, inspect linked passengers, release cancelled seats, and assign departure-level coaches/drivers |
| `/admin/quotes` | **Quote Requests & Builder:** Interactive itemized operator quotation builder supporting 11 components (vehicle hire, fuel, driver allowance, tolls, parking, permits, night halt, extra-day, extra-distance, custom lines), 5 inclusion states (`Included`, `Separately Charged`, `Payable at Actuals`, `To Be Confirmed`, `Not Applicable`), discounts, taxes, provisional alerts, PDF export, WhatsApp prefill link, and one-click simulated acceptance into Dispatch |
| `/admin/fleet` | **Fleet Management:** Operational vs maintenance toggles, sample unit additions (no fake registration numbers), and per-unit date-range availability checking |
| `/admin/drivers` | **Drivers:** Sample driver roster (explicitly marked demo) with duty toggle and overlapping date-window checks |
| `/admin/trips` | **Trips & Dispatch:** Assign physical vehicles and drivers to confirmed exclusive private/package dispatches with automatic date-overlap rejection across trips and scheduled departures, plus Driver Trip Sheet PDFs |
| `/admin/payments` | **Payments:** Separates simulated advances collected, pending advances, estimated balances, refunded demo records, and uncollected open quote pipeline — with zero real transaction claims or payment QR codes |
| `/admin/documents` | **Documents & WhatsApp Demo:** Mode-aware browser PDF suite (`Confirmation`, `Itemized Quotation`, `Sample Receipt`, `Itinerary`, `Driver Trip Sheet`) and a visual frontend-only WhatsApp workflow simulator |

---

## Configuration & Assets

### 1. Business Details & Configurable Pricing (`src/config/business.ts`)
Edit `src/config/business.ts` to customize:
- `brand` (business name, tagline, logo fallback wordmark, demo notices)
- `contact` (phone display/raw, WhatsApp E.164 digits, email, service hours, deployment origin fallback for website QR codes)
- `pricing.vehicles` (`innova-crysta`, `traveller-17`, reference tariff notes)
- `pricing.packages` (`configuredAmount`, `pricingBasis`, `availableModes`, disclaimers)
- `pricing.defaultQuoteLineTemplates` & `pricing.approvedIllustrativeQuotes`
- `adminOverviewBaseline` (today / 7d / 30d historical illustrative figures)

### 2. LocalStorage Architecture & Demo Reset
- Active schema key: `suranna_travels_demo_state_v3`
- Automatic migration upgrades legacy `v1` and `v2` LocalStorage entries safely onto the current schema without losing live demo submissions or carrying over legacy per-km billing formulas, displaying a dismissible upgrade notice in Admin.
- Click **Reset Demo** inside the Admin top bar at any time to restore the initial seeded `v2` departures, seat reservations, quote requests, dispatches, fleet units, and driver roster.

### 3. Local Optimized Photography (`public/images/`)
All photographs are stored locally as compressed WebP files (including `-sm.webp` responsive variants) under `public/images/{hero,fleet,destinations,experiences}/` and indexed in `public/images/asset-manifest.json`.
